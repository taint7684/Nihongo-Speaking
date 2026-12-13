import { TriangleAlert } from "lucide-react";

export default function ErrorPage({ reset = () => location.reload() } = {}) {
  return (
    <section role="alert" className="ns box notice">
      <TriangleAlert aria-hidden="true" />
      <h2>Chưa mở được bài này</h2>
      <p>Bạn có thể thử lại hoặc chọn một bài khác.</p>
      <div className="row">
        <button onClick={reset}>Thử lại</button>
        <button onClick={() => history.back()}>Về trang trước</button>
        <a href="/">Về Hôm nay</a>
      </div>
    </section>
  );
}
