import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { useWallet } from '../hooks/useWallet';
import { CONTRACTS } from '../config/contracts';
import { DollarSign, TrendingUp, Receipt } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const Royalties = () => {
  const { account, signer } = useWallet();
  const [royalties, setRoyalties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalEarned, setTotalEarned] = useState('0');

  // Sample data for charts
  const royaltiesBreakdown = [
    { name: 'Gen #1', value: 0.5, color: '#0449b9ff' },
    { name: 'Gen #2', value: 0.3, color: '#10b981' },
    { name: 'Gen #3', value: 0.2, color: '#f59e0b' },
    { name: 'Other NFTs', value: 0.1, color: '#ef4444' }
  ];

  const royaltiesOverTime = [
    { month: 'Jan', amount: 0.1 },
    { month: 'Feb', amount: 0.3 },
    { month: 'Mar', amount: 0.2 },
    { month: 'Apr', amount: 0.4 },
    { month: 'May', amount: 0.6 },
    { month: 'Jun', amount: 0.5 }
  ];

  useEffect(() => {
    if (account && signer) {
      fetchRoyalties();
    }
  }, [account, signer]);

  const fetchRoyalties = async () => {
    try {
      // This would need to fetch royalty data from backend or contract
      // For now, we'll show placeholders
      setRoyalties([
        {
          id: 1,
          nftName: 'Sample NFT #1',
          amount: '0.05',
          date: '2024-01-15',
          buyer: '0x1234...5678'
        }
      ]);
      setTotalEarned('0.05');
    } catch (error) {
      console.error('Error fetching royalties:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!account) {
    return (
      <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
        <div className="text-center">
          <Receipt className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <h3 className="text-lg font-semibold text-white mb-2">Royalties</h3>
          <p className="text-gray-400">Connect your wallet to view royalties</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
      <div className="flex items-center space-x-3 mb-4">
        <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
          <DollarSign className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white">Royalties</h3>
          <p className="text-sm text-gray-400">Earn from secondary sales</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-gray-300">Total Earned</span>
          <div className="flex items-center space-x-2">
            <DollarSign className="w-4 h-4 text-green-400" />
            <span className="text-white font-semibold">
              {loading ? '...' : `${totalEarned} ETH`}
            </span>
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-xl p-4 border border-green-500/20">
          <h4 className="text-green-400 font-medium mb-3 flex items-center">
            <TrendingUp className="w-4 h-4 mr-2" />
            Royalty Earnings:
          </h4>
          {loading ? (
            <p className="text-sm text-green-300">Loading...</p>
          ) : royalties.length === 0 ? (
            <p className="text-sm text-green-300">No royalties earned yet</p>
          ) : (
            <div className="space-y-2">
              {royalties.map((royalty) => (
                <div key={royalty.id} className="flex justify-between items-center text-sm">
                  <div>
                    <span className="text-white">{royalty.nftName}</span>
                    <span className="text-gray-400 ml-2">({royalty.date})</span>
                  </div>
                  <span className="text-green-400 font-semibold">{royalty.amount} ETH</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="text-xs text-gray-400 text-center">
          Royalties are automatically paid on secondary sales
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        {/* Royalties Breakdown Pie Chart */}
        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
          <h4 className="text-white font-semibold mb-4 flex items-center">
            <Receipt className="w-5 h-5 mr-2 text-green-400" />
            Royalties by NFT
          </h4>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={royaltiesBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {royaltiesBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                  formatter={(value) => [`${value} ETH`, 'Royalties']}
                />
                <Legend
                  wrapperStyle={{ color: '#9ca3af' }}
                  iconType="circle"
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Royalties Over Time */}
        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
          <h4 className="text-white font-semibold mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-blue-400" />
            Royalties Over Time
          </h4>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={royaltiesOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="month" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                  formatter={(value) => [`${value} ETH`, 'Royalties']}
                />
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: '#10b981', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Royalties;