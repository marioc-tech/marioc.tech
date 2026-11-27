import { Link } from 'react-router'
import ReactMarkdown, { type Components } from 'react-markdown'

const components: Components = {
  a: ({ href, children }) => {
    if (href?.startsWith('/')) {
      return <Link to={href}>{children}</Link>
    }
    return <a href={href}>{children}</a>
  },
}

type MarkdownProps = {
  children: string
}

export function Markdown({ children }: MarkdownProps) {
  return (
    <div className="post">
      <ReactMarkdown components={components}>{children}</ReactMarkdown>
    </div>
  )
}
