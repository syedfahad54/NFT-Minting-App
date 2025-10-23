import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { useWallet } from '../hooks/useWallet';
import { CONTRACTS } from '../config/contracts';
import { Gift, Coins, TrendingUp } from 'lucide-react';
import { RadialBarChart, RadialBar, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const Rewards = () => {
  const { account, signer } = useWallet();
  const [balance, setBalance] = useState('0');
  const [loading, setLoading] = useState(true);

  // Sample data for charts
  const progressData = [
    {
      name: 'Progress',
      value: 75, // 75% towards next milestone
      fill: '#3b82f6'
    }
  ];

  const rewardsOverTime = [
    { week: 'Week 1', rewards: 5 },
    { week: 'Week 2', rewards: 12 },
    { week: 'Week 3', rewards: 8 },
    { week: 'Week 4', rewards: 15 },
    { week: 'Week 5', rewards: 22 },
    { week: 'Week 6', rewards: 18 }
  ];

  useEffect(() => {
    if (account && signer) {
      fetchBalance();
    }
  }, [account, signer]);

  const fetchBalance = async () => {
    try {
      // This would need the RewardToken contract ABI and address
      // For now, we'll show a placeholder
      setBalance('0.00');
    } catch (error) {
      console.error('Error fetching balance:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!account) {
    return (
      <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
        <div className="text-center">
          <Gift className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <h3 className="text-lg font-semibold text-white mb-2">Reward Tokens</h3>
          <p className="text-gray-400">Connect your wallet to view rewards</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
      <div className="flex items-center space-x-3 mb-4">
        <div className="w-10 h-10 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center">
          <Coins className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white">Reward Tokens</h3>
          <p className="text-sm text-gray-400">Earn RWT for NFT activities</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-gray-300">Your Balance</span>
          <div className="flex items-center space-x-2">
            <Coins className="w-4 h-4 text-yellow-400" />
            <span className="text-white font-semibold">
              {loading ? '...' : `${balance} RWT`}
            </span>
          </div>
        </div>

        <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 rounded-xl p-4 border border-yellow-500/20">
          <h4 className="text-yellow-400 font-medium mb-3 flex items-center">
            <TrendingUp className="w-4 h-4 mr-2" />
            Earn Rewards By:
          </h4>
          <ul className="text-sm text-yellow-300 space-y-1">
            <li>• Minting NFTs: <span className="font-semibold">10 RWT</span></li>
            <li>• Burning NFTs: <span className="font-semibold">5 RWT</span></li>
            <li>• Buying NFTs: <span className="font-semibold">5 RWT</span></li>
            <li>• Selling NFTs: <span className="font-semibold">10 RWT</span></li>
          </ul>
        </div>

        <div className="text-xs text-gray-400 text-center">
          Rewards are automatically credited to your wallet
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        {/* Progress Circle */}
        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
          <h4 className="text-white font-semibold mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-blue-400" />
            Next Milestone Progress
          </h4>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="90%" data={progressData}>
                <RadialBar dataKey="value" cornerRadius={10} fill="#3b82f6" />
                <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" className="fill-white text-lg font-bold">
                  75%
                </text>
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-gray-400 text-sm text-center mt-2">25 RWT to next milestone</p>
        </div>

        {/* Rewards Over Time */}
        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
          <h4 className="text-white font-semibold mb-4 flex items-center">
            <Coins className="w-5 h-5 mr-2 text-yellow-400" />
            Rewards Over Time
          </h4>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rewardsOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="week" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="rewards"
                  stroke="#fbbf24"
                  strokeWidth={3}
                  dot={{ fill: '#fbbf24', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: '#fbbf24', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Rewards;