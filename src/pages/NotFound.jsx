import { Link } from 'react-router-dom';
import Page from '../components/Page';

export default function NotFound() {
  return (
    <Page title="Page not found" className="narrow">
      <div className="empty">
        <h1>Wrong turn</h1>
        <p>There&rsquo;s no page at this address. The stock list has every car we have.</p>
        <Link to="/stock" className="btn btn--dark">
          Browse stock
        </Link>
      </div>
    </Page>
  );
}
