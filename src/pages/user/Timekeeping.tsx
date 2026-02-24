import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { format } from 'date-fns';
import { Clock, CheckCircle } from 'lucide-react';

export default function Timekeeping() {
  const { user } = useAuth();
  const [todayLog, setTodayLog] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const today = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    if (user) {
      fetchTodayLog();
    }
  }, [user]);

  const fetchTodayLog = async () => {
    try {
      const { data, error } = await supabase
        .from('time_logs')
        .select('*')
        .eq('user_id', user!.id)
        .eq('date', today)
        .single();
      
      if (error && error.code !== 'PGRST116') {
        console.error(error);
      } else if (data) {
        setTodayLog(data);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClockInOut = async (type: 'in' | 'out') => {
    setLoading(true);
    const now = new Date().toISOString();

    try {
      if (type === 'in') {
        // Clock In
        const { data, error } = await supabase
          .from('time_logs')
          .insert({
            user_id: user!.id,
            date: today,
            clock_in: now
          })
          .select()
          .single();
        
        if (error) throw error;
        setTodayLog(data);
      } else {
        // Clock Out
        const { data, error } = await supabase
          .from('time_logs')
          .update({ clock_out: now })
          .eq('id', todayLog.id)
          .select()
          .single();
          
        if (error) throw error;
        setTodayLog(data);
      }
    } catch (error) {
      console.error(error);
      alert('Đã có lỗi xảy ra. Không thể chấm công.');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !todayLog) return <div className="text-center py-10">Đang tải biểu mẫu...</div>;

  const isClockedIn = !!todayLog?.clock_in;
  const isClockedOut = !!todayLog?.clock_out;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden p-6 md:p-8">
        <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-100">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Chấm Công Hôm Nay</h2>
            <p className="text-gray-500 mt-1">{format(new Date(), 'dd/MM/yyyy')}</p>
          </div>
          <div className="bg-blue-50 text-blue-600 p-3 rounded-full">
            <Clock className="w-8 h-8" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className={`p-6 rounded-xl border-2 transition-colors ${isClockedIn ? 'border-green-200 bg-green-50' : 'border-gray-100 bg-gray-50'}`}>
            <h3 className="font-semibold text-gray-700 mb-2">Giờ Vào</h3>
            {isClockedIn ? (
              <p className="text-3xl font-bold text-green-600">
                {format(new Date(todayLog.clock_in), 'HH:mm')}
              </p>
            ) : (
              <p className="text-xl text-gray-400 font-medium">Chưa chấm công</p>
            )}
          </div>
          
          <div className={`p-6 rounded-xl border-2 transition-colors ${isClockedOut ? 'border-orange-200 bg-orange-50' : 'border-gray-100 bg-gray-50'}`}>
            <h3 className="font-semibold text-gray-700 mb-2">Giờ Ra</h3>
            {isClockedOut ? (
              <p className="text-3xl font-bold text-orange-600">
                {format(new Date(todayLog.clock_out), 'HH:mm')}
              </p>
            ) : (
              <p className="text-xl text-gray-400 font-medium">Chưa chấm công</p>
            )}
          </div>
        </div>

        <div className="flex justify-center space-x-4">
          {!isClockedIn ? (
            <button
              onClick={() => handleClockInOut('in')}
              disabled={loading}
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-sm w-full md:w-auto transition-colors disabled:opacity-50"
            >
              Chấm Công Vào
            </button>
          ) : !isClockedOut ? (
            <button
              onClick={() => handleClockInOut('out')}
              disabled={loading}
              className="px-8 py-3 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-lg shadow-sm w-full md:w-auto transition-colors disabled:opacity-50"
            >
              Chấm Công Ra
            </button>
          ) : (
            <div className="flex items-center text-green-600 font-medium px-6 py-3 bg-green-50 rounded-lg w-full justify-center">
              <CheckCircle className="w-5 h-5 mr-2" />
              Bạn đã hoàn thành chấm công hôm nay
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
