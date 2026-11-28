
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface AssistantMessageProps {
  content: string;
  isStreaming?: boolean;
}

export default function AssistantMessage({
  content,
  isStreaming = false,
}: AssistantMessageProps) {
  return (
    <div className="assistant-markdown min-w-0 text-[15px] leading-7 text-gray-700">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="mb-4 mt-6 text-2xl font-bold tracking-tight text-gray-900 first:mt-0">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mb-3 mt-6 text-xl font-bold tracking-tight text-gray-900 first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mb-2 mt-5 text-lg font-semibold text-gray-900">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="mb-3 leading-7 last:mb-0">{children}</p>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-gray-900">
              {children}
            </strong>
          ),
          ul: ({ children }) => (
            <ul className="mb-4 ml-1 list-disc space-y-2 pl-5 marker:text-emerald-500">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="mb-4 ml-1 list-decimal space-y-2 pl-5 marker:font-semibold marker:text-emerald-600">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="pl-1 leading-7">{children}</li>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-4 border-l-4 border-emerald-400 bg-emerald-50/70 py-3 pl-4 pr-3 text-gray-700">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-5 border-gray-200" />,
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-emerald-700 underline decoration-emerald-300 underline-offset-4 hover:text-emerald-800"
            >
              {children}
            </a>
          ),
          table: ({ children }) => (
            <div className="my-4 w-full overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full min-w-105 border-collapse text-left text-sm">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-emerald-50 text-gray-800">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="border-b border-gray-200 px-4 py-3 font-semibold">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-b border-gray-100 px-4 py-3 align-top">
              {children}
            </td>
          ),
          tr: ({ children }) => (
            <tr className="even:bg-gray-50/70">{children}</tr>
          ),
          input: ({ checked, ...props }) => (
            <input
              {...props}
              type="checkbox"
              checked={checked}
              readOnly
              className="mr-2 accent-emerald-600"
            />
          ),
          pre: ({ children }) => (
            <pre className="my-4 overflow-x-auto rounded-xl bg-gray-950 p-4 text-sm leading-6 text-gray-100">
              {children}
            </pre>
          ),
          code: ({ className, children }) => {
            const isBlock = Boolean(className);

            return isBlock ? (
              <code className="font-mono text-[13px]">{children}</code>
            ) : (
              <code className="rounded-md bg-emerald-50 px-1.5 py-0.5 font-mono text-[13px] text-emerald-800">
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>

      {isStreaming && (
        <span className="ml-1 inline-block h-4 w-1.5 animate-pulse rounded-sm bg-emerald-500 align-middle" />
      )}
    </div>
  );
}
