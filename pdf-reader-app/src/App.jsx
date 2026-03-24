import ErrorBoundary from './components/ErrorBoundary';
import Reader from './pages/Reader';

function App() {
  return (
    <ErrorBoundary>
      <Reader />
    </ErrorBoundary>
  );
}

export default App;
