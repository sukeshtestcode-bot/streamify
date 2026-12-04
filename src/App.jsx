import StreamlifyErrorBoundary from './components/error/StreamlifyErrorBoundary.jsx';
import StreamlifyAppCore from './StreamlifyAppCore.jsx';

export default function App() {
  return (
    <StreamlifyErrorBoundary>
      <StreamlifyAppCore />
    </StreamlifyErrorBoundary>
  );
}
