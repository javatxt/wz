export default function DemoBanner({ text }: { text?: string }) {
  return (
    <div className="demo-banner" role="status">
      <strong>演示数据</strong>
      <span>{text || "当前为界面演示数据。部署到 GitHub 并启用 Actions 采集后，会自动替换为服务器真实记录。"}</span>
    </div>
  );
}
