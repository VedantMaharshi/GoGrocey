import { ORDER_CANCELLED_STATUS, ORDER_STATUS_STEPS } from "../utils/orderStatus";

const istDateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
  timeZoneName: "short",
});

const formatStatusTime = (dateValue) => {
  if (!dateValue) return null;

  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return null;

  return istDateTimeFormatter.format(date);
};

const OrderProgress = ({
  status,
  statusHistory = [],
  createdAt,
  onAdvance,
  onCancel,
  isUpdating = false,
}) => {
  const isCancelled = status === ORDER_CANCELLED_STATUS;
  const statusIndex = ORDER_STATUS_STEPS.indexOf(status);
  const currentIndex = isCancelled ? 0 : Math.max(statusIndex, 0);
  const nextIndex =
    !isCancelled && currentIndex < ORDER_STATUS_STEPS.length - 1
      ? currentIndex + 1
      : -1;
  const history = Array.isArray(statusHistory) ? statusHistory : [];
  const statusTimes = new Map(history.map((entry) => [entry.status, entry.updatedAt]));
  if (!statusTimes.has(ORDER_STATUS_STEPS[0]) && createdAt) {
    statusTimes.set(ORDER_STATUS_STEPS[0], createdAt);
  }
  const cancelledAt = statusTimes.get(ORDER_CANCELLED_STATUS);
  const cancelledTime = formatStatusTime(cancelledAt);

  return (
    <section className="mt-4 rounded-md border border-gray-200 bg-gray-50 p-4" aria-label="Order progress">
      {isCancelled && (
        <p className="mb-3 font-medium text-red-600">
          This order has been cancelled.
          {cancelledTime && (
            <time className="ml-2 font-normal text-gray-600">{cancelledTime}</time>
          )}
        </p>
      )}
      <ol className="space-y-2">
        {ORDER_STATUS_STEPS.map((step, index) => {
          const isCompleted = isCancelled
            ? statusTimes.has(step)
            : index < currentIndex;
          const isCurrent = !isCancelled && index === currentIndex;
          const isNext = index === nextIndex;
          const isActionable = Boolean(onAdvance) && isNext;
          const updatedAt = statusTimes.get(step);
          const formattedTime = formatStatusTime(updatedAt);
          const stepColor = isCompleted
            ? "border-green-600 bg-green-600"
            : isCurrent
              ? "border-indigo-600 bg-indigo-600"
              : isNext
                ? "border-indigo-500 bg-indigo-50"
                : "border-gray-300 bg-white";
          const textColor = isCompleted
            ? "text-green-700"
            : isCurrent || isNext
              ? "text-indigo-700"
              : "text-gray-400";
          const content = (
            <>
              <span className={`mt-1 h-3 w-3 shrink-0 rounded-full border-2 ${stepColor}`} />
              <span className="flex-1">{step}</span>
              <time className={`shrink-0 text-xs ${formattedTime ? "text-gray-500" : "text-gray-400"}`}>
                {formattedTime || "Not yet updated"}
              </time>
              {isActionable && (
                <span className="shrink-0 text-xs font-semibold">
                  {step === "Order Accepted" ? "Accept the order" : "Update status"}
                </span>
              )}
            </>
          );

          return (
            <li key={step}>
              {isActionable ? (
                <button
                  type="button"
                  className={`flex w-full items-start gap-3 rounded px-2 py-1 text-left font-medium ${textColor} hover:bg-indigo-100 disabled:cursor-wait disabled:opacity-60`}
                  onClick={() => onAdvance(step)}
                  disabled={isUpdating}
                  aria-label={`Update order status to ${step}`}
                >
                  {content}
                </button>
              ) : (
                <div
                  className={`flex items-start gap-3 px-2 py-1 ${textColor} ${isCurrent ? "font-semibold" : ""}`}
                  aria-current={isCurrent ? "step" : undefined}
                >
                  {content}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {onCancel && !isCancelled && status !== ORDER_STATUS_STEPS.at(-1) && (
        <button
          type="button"
          className="mt-3 rounded border border-red-300 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:cursor-wait disabled:opacity-60"
          onClick={onCancel}
          disabled={isUpdating}
        >
          Cancel the order
        </button>
      )}
    </section>
  );
};

export default OrderProgress;
