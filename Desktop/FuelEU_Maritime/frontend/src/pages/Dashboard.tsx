import React, { useState, useEffect } from 'react';
import { routesAPI, complianceAPI, bankingAPI, poolingAPI } from '../api/client';
import { Route, RouteComparison, ShipCompliance, BankEntry, Pool } from '../types';

const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'routes' | 'compare' | 'banking' | 'pooling'>('routes');
  const [routes, setRoutes] = useState<Route[]>([]);
  const [comparison, setComparison] = useState<RouteComparison[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const year = new Date().getFullYear();

  useEffect(() => {
    loadRoutes();
  }, []);

  const loadRoutes = async () => {
    try {
      setLoading(true);
      const res = await routesAPI.getAll();
      setRoutes(res.data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const loadComparison = async () => {
    try {
      setLoading(true);
      const res = await routesAPI.getComparison(year);
      setComparison(res.data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleSetBaseline = async (routeId: string) => {
    try {
      await routesAPI.setBaseline(routeId);
      await loadRoutes();
      await loadComparison();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    if (activeTab === 'compare') {
      loadComparison();
    }
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-blue-600 text-white p-6 shadow-lg">
        <h1 className="text-3xl font-bold">FuelEU Maritime Dashboard</h1>
        <p className="text-blue-100">Compliance Platform</p>
      </header>

      {error && (
        <div className="mx-6 mt-4 p-4 bg-red-100 text-red-800 rounded-lg">
          {error}
          <button onClick={() => setError('')} className="float-right text-red-600">✕</button>
        </div>
      )}

      <div className="p-6">
        <div className="flex gap-2 mb-6 border-b border-slate-200">
          {(['routes', 'compare', 'banking', 'pooling'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 font-medium ${
                activeTab === tab
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {activeTab === 'routes' && (
            <div className="card">
              <h2 className="text-xl font-bold mb-4">Routes</h2>
              {loading ? (
                <p>Loading...</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-100">
                      <tr>
                        <th className="px-4 py-2 text-left">Route ID</th>
                        <th className="px-4 py-2 text-left">Vessel Type</th>
                        <th className="px-4 py-2 text-left">Fuel Type</th>
                        <th className="px-4 py-2 text-left">GHG Intensity</th>
                        <th className="px-4 py-2 text-left">Fuel Consumption</th>
                        <th className="px-4 py-2 text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {routes.map((route) => (
                        <tr key={route.id} className="border-b hover:bg-slate-50">
                          <td className="px-4 py-2">{route.routeId}</td>
                          <td className="px-4 py-2">{route.vesselType}</td>
                          <td className="px-4 py-2">{route.fuelType}</td>
                          <td className="px-4 py-2">{route.ghgIntensity.toFixed(2)}</td>
                          <td className="px-4 py-2">{route.fuelConsumption}</td>
                          <td className="px-4 py-2">
                            <button
                              onClick={() => handleSetBaseline(route.routeId)}
                              disabled={route.isBaseline}
                              className={`px-3 py-1 rounded text-sm ${
                                route.isBaseline
                                  ? 'bg-green-100 text-green-800 cursor-default'
                                  : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                              }`}
                            >
                              {route.isBaseline ? '✓ Baseline' : 'Set Baseline'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'compare' && (
            <div className="card">
              <h2 className="text-xl font-bold mb-4">Comparison (vs Baseline)</h2>
              {loading ? (
                <p>Loading...</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-100">
                      <tr>
                        <th className="px-4 py-2 text-left">Route ID</th>
                        <th className="px-4 py-2 text-left">Baseline GHG</th>
                        <th className="px-4 py-2 text-left">Current GHG</th>
                        <th className="px-4 py-2 text-left">% Diff</th>
                        <th className="px-4 py-2 text-left">Compliant</th>
                      </tr>
                    </thead>
                    <tbody>
                      {comparison.map((comp, i) => (
                        <tr key={i} className="border-b hover:bg-slate-50">
                          <td className="px-4 py-2">{comp.comparisonRoute.routeId}</td>
                          <td className="px-4 py-2">{comp.baselineRoute.ghgIntensity.toFixed(2)}</td>
                          <td className="px-4 py-2">{comp.comparisonRoute.ghgIntensity.toFixed(2)}</td>
                          <td className="px-4 py-2">{comp.percentDiff.toFixed(2)}%</td>
                          <td className="px-4 py-2">
                            <span className={`badge ${comp.compliant ? 'badge-success' : 'badge-danger'}`}>
                              {comp.compliant ? '✓ Yes' : '✕ No'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'banking' && (
            <div className="card">
              <h2 className="text-xl font-bold mb-4">Banking (Article 20)</h2>
              <p className="text-slate-600">Manage compliance balance banking</p>
            </div>
          )}

          {activeTab === 'pooling' && (
            <div className="card">
              <h2 className="text-xl font-bold mb-4">Pooling (Article 21)</h2>
              <p className="text-slate-600">Manage pool memberships</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
