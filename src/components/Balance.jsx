import { useState, useEffect } from 'react';
import { Plus, AlertTriangle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { getAllMinutes, getAllTranscripts } from '../services/api';
import AddMinutesModal from './AddMinutesModal';
import analytics from '../utils/analytics';

const Balance = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const [minutesData, setMinutesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [usedMinutes, setUsedMinutes] = useState(0);
  const [showWarningModal, setShowWarningModal] = useState(false);

  const loadMinutesData = async () => {
    try {
      setLoading(true);
      const [minutesResponse, transcriptsResponse] = await Promise.all([
        getAllMinutes(),
        getAllTranscripts()
      ]);

      setMinutesData(minutesResponse.reverse());

      const totalUsed = transcriptsResponse.reduce((sum, transcript) => {
        return sum + (transcript.duration_minutes || 0);
      }, 0);
      setUsedMinutes(Math.round(totalUsed));
    } catch (error) {
      console.error('Error loading minutes data:', error);
      showNotification('Failed to load minutes data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMinutesData();
  }, []);

  useEffect(() => {
    if (!loading && usedMinutes > 0) {
      const { percentage } = calculateTotals();
      if (percentage > 80) {
        setShowWarningModal(true);
      }
    }
  }, [usedMinutes, minutesData, loading]);

  const calculateTotals = () => {
    const total = minutesData
      .filter(item => item.status === 'Approved')
      .reduce((sum, item) => sum + parseInt(item.minutes || 0), 0);

    const percentage = total > 0 ? Math.round((usedMinutes / total) * 100) : 0;

    return { spent: usedMinutes, total, percentage };
  };

  const getStatusColor = (status) => {
    const statusMap = {
      'Processing': 'Pending',
      'Pending': 'Pending',
      'Approved': 'Approved',
      'Rejected': 'Rejected'
    };

    const normalizedStatus = statusMap[status] || 'Pending';

    switch (normalizedStatus) {
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Approved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: '2-digit',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const handleAddSuccess = () => {
    setShowAddModal(false);
    loadMinutesData();
    showNotification('Minutes request submitted successfully', 'success');
  };

  const { spent, total, percentage } = calculateTotals();

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Voice Credits</h1>
          <button
            onClick={() => {
              analytics({ 'gtm.text': 'Credits_AddRequest' });
              setShowAddModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={20} />
            <span>Add Request</span>
          </button>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <p className="text-sm text-gray-600 mb-2">Usage</p>
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-4xl font-bold text-gray-900">{spent}/{total}</span>
            <span className="text-sm text-gray-500">minutes</span>
            <span className="ml-auto text-2xl font-semibold text-gray-900">{percentage}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-green-500 h-3 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(percentage, 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">Requests</h2>
              <span className="text-sm text-gray-500">{minutesData.length} total</span>
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading...</div>
          ) : minutesData.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No requests found</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Requested by
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Description
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Minutes
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {minutesData.map((request) => (
                    <tr key={request._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-blue-600">{request.uploaded_by}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-900">{formatDate(request.date)}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-gray-900">{request.description}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-gray-900">{request.minutes}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full border ${getStatusColor(request.status)}`}>
                          {request.status === 'Processing' ? 'Pending' : request.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showAddModal && (
        <AddMinutesModal
          onClose={() => setShowAddModal(false)}
          onSuccess={handleAddSuccess}
        />
      )}

      {showWarningModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-yellow-100 rounded-full">
                <AlertTriangle className="w-6 h-6 text-yellow-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 text-center mb-2">
                Running Low on Minutes
              </h3>
              <p className="text-gray-600 text-center mb-6">
                You've used over 80% of your available minutes. Consider topping up to avoid service interruption.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    analytics({ 'gtm.text': 'Credits_Dismiss' });
                    setShowWarningModal(false);
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                >
                  Dismiss
                </button>
                <button
                  onClick={() => {
                    analytics({ 'gtm.text': 'Credits_TopUpNow' });
                    setShowWarningModal(false);
                    setShowAddModal(true);
                  }}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Top Up Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Balance;
