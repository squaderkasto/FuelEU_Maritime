import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3001';

const api = axios.create({ baseURL: API_BASE });

export const routesAPI = {
  getAll: () => api.get('/routes'),
  setBaseline: (routeId: string) => api.post(`/routes/${routeId}/baseline`),
  getComparison: (year: number) => api.get('/routes/comparison', { params: { year } }),
};

export const complianceAPI = {
  getCB: (shipId: string, year: number) => api.get('/compliance/cb', { params: { shipId, year } }),
  getAdjustedCB: (shipId: string, year: number) => api.get('/compliance/adjusted-cb', { params: { shipId, year } }),
};

export const bankingAPI = {
  getRecords: (shipId: string) => api.get('/banking/records', { params: { shipId } }),
  bank: (shipId: string, year: number, cbAmount: number) => api.post('/banking/bank', { shipId, year, cbAmount }),
  apply: (shipId: string, year: number, amount: number) => api.post('/banking/apply', { shipId, year, amount }),
};

export const poolingAPI = {
  create: (year: number, members: any[]) => api.post('/pools', { year, members }),
  list: (year: number) => api.get('/pools', { params: { year } }),
};

export default api;
