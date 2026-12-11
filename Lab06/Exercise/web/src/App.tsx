import { AuthProvider } from './auth/AuthProvider';
import { AccountControls } from './auth/AccountControls';

export default function App() {
  return <AuthProvider><main><h1>Bảng tin bằng chứng</h1><AccountControls /></main></AuthProvider>;
}
