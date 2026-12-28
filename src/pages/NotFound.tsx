import { Link } from 'react-router-dom'
import { ArrowLeft, BookOpen } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="page not-found-page">
      <div className="empty-state-card">
        <span className="eyebrow">404 · 页面未找到</span>
        <h1>这条检验路径不存在</h1>
        <p>可能是链接已失效，或虫种条目已被调整。你可以回到工作台，或从图鉴重新开始检索。</p>
        <div className="button-row">
          <Link to="/" className="btn btn-green">
            <ArrowLeft size={17} aria-hidden /> 返回工作台
          </Link>
          <Link to="/atlas" className="btn btn-secondary">
            <BookOpen size={17} aria-hidden /> 浏览寄生虫图鉴
          </Link>
        </div>
      </div>
    </div>
  )
}
