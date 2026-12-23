export default function CartNotices({ messages }: { messages: string[] }) {
  return (
    <div role="status">
      {messages.length > 0 && (
        <ul className="mt-6 space-y-1 rounded-md bg-yellow-100 px-4 py-3">
          {messages.map(message => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
