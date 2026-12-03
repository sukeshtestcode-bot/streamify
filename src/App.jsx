import StreamifyErrorBoundary from './components/error/StreamifyErrorBoundary.jsx';
import StreamifyAppCore from './StreamifyAppCore.jsx';

export default function App() {
  return (
    <StreamifyErrorBoundary>
      <StreamifyAppCore />
    </StreamifyErrorBoundary>
  );
}
