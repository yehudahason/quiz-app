import { Link } from "react-router-dom";
import Layout from "../Layout";

export default function NotFound() {
  return (
    <Layout>
      <div className="sec1 start-con1">
        <h1><span className="b">Page not found</span></h1>
        <p>The quiz page you requested does not exist.</p>
        <Link className="restart-btn home-link" to="/">Back to quiz</Link>
      </div>
    </Layout>
  );
}
