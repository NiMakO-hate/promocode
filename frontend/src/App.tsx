import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { Login } from './pages/Login';
import { Users } from './pages/Users';
import { Promocodes } from './pages/Promocodes';
import { Orders } from './pages/Orders';
import { AnalyticsUsers } from './pages/AnalyticsUsers';
import { AnalyticsPromocodes } from './pages/AnalyticsPromocodes';
import { PromoUsageHistory } from './pages/PromoUsageHistory';
import { PrivateRoute } from './components/PrivateRoute';

const theme = createTheme({
  palette: {
    mode: 'light',
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/users"
            element={
              <PrivateRoute>
                <Users />
              </PrivateRoute>
            }
          />
          <Route
            path="/promocodes"
            element={
              <PrivateRoute>
                <Promocodes />
              </PrivateRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <PrivateRoute>
                <Orders />
              </PrivateRoute>
            }
          />
          <Route
            path="/analytics/users"
            element={
              <PrivateRoute>
                <AnalyticsUsers />
              </PrivateRoute>
            }
          />
          <Route
            path="/analytics/promocodes"
            element={
              <PrivateRoute>
                <AnalyticsPromocodes />
              </PrivateRoute>
            }
          />
          <Route
            path="/analytics/promo-usage"
            element={
              <PrivateRoute>
                <PromoUsageHistory />
              </PrivateRoute>
            }
          />
          <Route path="/" element={<Navigate to="/users" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
