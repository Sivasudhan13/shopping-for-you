import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Printer, CheckCircle2, FileText, Star } from 'lucide-react';
import api from '../services/api';

export default function InvoicePage() {
  const { invoiceNumber } = useParams();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [rating, setRating] = useState(5);
  const [reviewerName, setReviewerName] = useState('');
  const [comment, setComment] = useState('');
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  useEffect(() => {
    setLoading(true);
    api
      .get(`/invoices/${invoiceNumber}?token=${encodeURIComponent(token)}`)
      .then((res) => {
        setInvoice(res.data.data);
        setReviewerName(res.data.data?.customer?.name || '');
      })
      .catch((err) => setError(err.message || 'Invoice not found.'))
      .finally(() => setLoading(false));
  }, [invoiceNumber, token]);

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!reviewerName.trim() || !comment.trim()) return;
    setFeedbackSubmitting(true);
    setFeedbackMsg('');
    try {
      const res = await api.post('/reviews', {
        invoiceNumber: invoice.invoiceNumber,
        userName: reviewerName.trim(),
        rating,
        comment: comment.trim(),
      });
      setFeedbackMsg(res.data.message || 'Thank you for your feedback!');
      setComment('');
    } catch (err) {
      setFeedbackMsg(err.message || 'Could not submit feedback.');
    } finally {
      setFeedbackSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-4 border-secondary border-t-primary animate-spin" />
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-3">
        <FileText className="w-12 h-12 text-text-muted mx-auto" />
        <h1 className="font-display text-2xl font-bold text-text-main">
          Invoice Unavailable
        </h1>
        <p className="text-sm text-text-muted">
          {error || 'This invoice link is invalid or expired.'}
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
      <div className="flex justify-end mb-4 print:hidden">
        <button
          type="button"
          onClick={() => window.print()}
          className="px-5 py-2.5 rounded-full bg-primary hover:bg-primary-dark text-primary-contrast text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors"
        >
          <Printer className="w-4 h-4" />
          Print / Save PDF
        </button>
      </div>

      <div className="bg-surface rounded-3xl border border-border shadow-card p-6 sm:p-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-border">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-primary-dark">
              SHOPPING FOR YOU
            </h1>
            <p className="text-xs text-text-muted mt-1">
              Your Style, Your Choice! • @shopping_for_you_001
            </p>
          </div>
          <div className="sm:text-right space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Invoice / Bill
            </p>
            <p className="font-display text-lg font-bold text-text-main">
              {invoice.invoiceNumber}
            </p>
            <p className="text-xs text-text-muted">
              {new Date(invoice.createdAt).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              })}
            </p>
          </div>
        </div>

        {/* Customer & Payment */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Billed To
            </p>
            <p className="font-bold text-text-main">{invoice.customer?.name}</p>
            <p className="text-text-muted">{invoice.customer?.phone}</p>
            {invoice.customer?.email && (
              <p className="text-text-muted">{invoice.customer.email}</p>
            )}
            {invoice.customer?.address && (
              <p className="text-text-muted">{invoice.customer.address}</p>
            )}
          </div>

          <div className="sm:text-right space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-text-muted">
              Payment Details
            </p>
            <p className="font-semibold text-text-main uppercase">
              Method: {invoice.paymentMethod}
            </p>
            <p className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {invoice.paymentStatus === 'paid' ? 'PAID' : 'PAYMENT PENDING'}
            </p>
          </div>
        </div>

        {/* Items Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-text-muted">
                <th className="py-3 pr-4">Item</th>
                <th className="py-3 px-2 text-center">Qty</th>
                <th className="py-3 px-2 text-right">Price</th>
                <th className="py-3 pl-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {invoice.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-3 pr-4 font-medium text-text-main">
                    {item.name}
                  </td>
                  <td className="py-3 px-2 text-center text-text-muted">
                    {item.quantity}
                  </td>
                  <td className="py-3 px-2 text-right text-text-muted">
                    ₹{item.price}
                  </td>
                  <td className="py-3 pl-2 text-right font-semibold text-text-main">
                    ₹{item.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end pt-4 border-t border-border">
          <div className="w-full sm:w-64 space-y-2 text-sm">
            <div className="flex justify-between text-text-muted">
              <span>Subtotal</span>
              <span>₹{invoice.subtotal}</span>
            </div>
            {invoice.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span>-₹{invoice.discount}</span>
              </div>
            )}
            {invoice.shippingCost > 0 && (
              <div className="flex justify-between text-text-muted">
                <span>Shipping</span>
                <span>₹{invoice.shippingCost}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-extrabold text-text-main pt-2 border-t border-border">
              <span>Total</span>
              <span>₹{invoice.total}</span>
            </div>
          </div>
        </div>

        {invoice.notes && (
          <div className="pt-4 border-t border-border text-xs text-text-muted">
            <span className="font-bold text-text-main">Notes:</span>{' '}
            {invoice.notes}
          </div>
        )}

        <div className="pt-4 border-t border-border text-center text-xs text-text-muted">
          Thank you for shopping with SHOPPING FOR YOU!
        </div>
      </div>

      {/* Customer 5-Star Feedback Form */}
      <div
        id="feedback"
        className="mt-8 bg-surface rounded-3xl border border-border shadow-card p-6 sm:p-8 space-y-4 print:hidden"
      >
        <div>
          <h2 className="font-display text-xl font-bold text-text-main">
            Share Your Feedback
          </h2>
          <p className="text-xs sm:text-sm text-text-muted mt-0.5">
            Rate your shopping experience with SHOPPING FOR YOU
          </p>
        </div>

        <form onSubmit={handleFeedbackSubmit} className="space-y-4">
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`${star} stars`}
                className="p-1 transition-transform hover:scale-110"
              >
                <Star
                  className={`w-7 h-7 ${
                    star <= rating
                      ? 'text-amber-500 fill-amber-400'
                      : 'text-border'
                  }`}
                />
              </button>
            ))}
            <span className="ml-2 text-xs font-bold text-text-muted">
              {rating} / 5 Stars
            </span>
          </div>

          <input
            type="text"
            required
            value={reviewerName}
            onChange={(e) => setReviewerName(e.target.value)}
            placeholder="Your Name"
            className="w-full px-4 py-2.5 rounded-xl bg-bg border border-border text-sm text-text-main focus:outline-none focus:border-primary"
          />

          <textarea
            rows={3}
            required
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Write a quick review about your products & experience..."
            className="w-full px-4 py-2.5 rounded-xl bg-bg border border-border text-sm text-text-main focus:outline-none focus:border-primary"
          />

          <button
            type="submit"
            disabled={feedbackSubmitting}
            className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary-dark text-primary-contrast text-sm font-semibold transition-colors disabled:opacity-60"
          >
            {feedbackSubmitting ? 'Submitting...' : 'Submit Feedback'}
          </button>

          {feedbackMsg && (
            <p className="text-xs font-semibold text-emerald-700">
              {feedbackMsg}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
