import React, { useEffect, useState } from "react";
import { getAIStatus, getProviderStatus } from "../data/aiBudget.js";

export function AIStatusPanel() {
  const [status, setStatus] = useState(null);
  const [providers, setProviders] = useState([]);

  useEffect(() => {
    const update = () => {
      setStatus(getAIStatus());
      setProviders(getProviderStatus());
    };
    update();
    const interval = setInterval(update, 30000);
    return () => clearInterval(interval);
  }, []);

  if (!status) return <div>Đang kiểm tra trạng thái AI...</div>;

  const { available, reason, budget, circuit } = status;

  return (
    <section className="surface-card ai-status-panel">
      <h3>Trạng thái AI & Ngân sách</h3>
      <div className="ai-status-header">
        <span className={available ? "status-online" : "status-offline"}>
          {available ? "✓ AI sẵn sàng" : "✗ AI tạm khóa"}
        </span>
        {!available && <span className="status-reason">{reason}</span>}
      </div>

      <div className="budget-grid">
        <div className="budget-item">
          <span className="budget-label">Hôm nay</span>
          <span className="budget-value">{budget.dailyUsed}/{budget.dailyLimit}</span>
          <div className="budget-bar">
            <div className="budget-fill" style={{ width: `${(budget.dailyUsed / budget.dailyLimit) * 100}%` }} />
          </div>
          <span className="budget-remaining">Còn: {budget.remainingDaily}</span>
        </div>
        <div className="budget-item">
          <span className="budget-label">Tháng này</span>
          <span className="budget-value">{budget.monthlyUsed}/{budget.monthlyLimit}</span>
          <div className="budget-bar">
            <div className="budget-fill" style={{ width: `${(budget.monthlyUsed / budget.monthlyLimit) * 100}%` }} />
          </div>
          <span className="budget-remaining">Còn: {budget.remainingMonthly}</span>
        </div>
        <div className="budget-item">
          <span className="budget-label">Tổng requests</span>
          <span className="budget-value">{budget.totalRequests}</span>
        </div>
      </div>

      <div className="circuit-breaker">
        <h4>Circuit Breaker</h4>
        <div className={`circuit-status ${circuit.open ? "open" : "closed"}`}>
          {circuit.open ? (
            <>
              <span className="circuit-open">🔴 MỞ (chặn request)</span>
              <span>Reset sau: {Math.ceil(circuit.resetInMs / 60000)} phút</span>
              <span>Lỗi liên tiếp: {circuit.failures}/{circuit.threshold}</span>
            </>
          ) : (
            <>
              <span className="circuit-closed">🟢 ĐÓNG (bình thường)</span>
              <span>Lỗi gần đây: {circuit.failures}/{circuit.threshold}</span>
            </>
          )}
        </div>
      </div>

      <div className="providers">
        <h4>Nhà cung cấp</h4>
        <ul>
          {providers.map((p) => (
            <li key={p.id}>
              <strong>{p.name}</strong> - {p.model} ({p.rpm} RPM, {p.rpd} RPD)
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default AIStatusPanel;