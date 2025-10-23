import React, { memo, useState, useEffect } from 'react';
import { useWallet } from '../hooks/useWallet';
import { Zap, Grid3X3, ShoppingBag, User, LogOut, Wifi, WifiOff, Settings } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const Navigation = memo(({ activeTab, setActiveTab }) => {
  const { account, formatAddress, disconnectWallet, getNetworkName, isCorrectNetwork } = useWallet();
  const [showProfile, setShowProfile] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');

  const fetchProfile = async () => {
    if (!account) return;
    try {
      const response = await axios.get(`${BACKEND_URL}/api/profile/${account}`);
      setProfileName(response.data.name || '');
      setProfileEmail(response.data.email || '');
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    }
  };

  const handleSaveProfile = async () => {
    try {
      await axios.post(`${BACKEND_URL}/api/profile`, {
        address: account,
        name: profileName,
        email: profileEmail
      });
      toast.success('Profile saved successfully!');
      setShowProfile(false);
    } catch (error) {
      console.error('Failed to save profile:', error);
      toast.error('Failed to save profile');
    }
  };

  useEffect(() => {
    if (showProfile) {
      fetchProfile();
    }
  }, [showProfile, account]);

  return (
    <nav className="bg-black/20 backdrop-blur-md border-b border-white/10 transform transition-all duration-300 ease-in-out">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Minikubes</h1>
              <p className="text-xs text-gray-400">Genesis Collection</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          {account && (
            <div className="flex items-center space-x-1 bg-black/20 rounded-full p-1 backdrop-blur-sm border border-white/5">
              <button
                onClick={() => setActiveTab('mint')}
                className={`px-6 py-2 rounded-full font-medium transition-all duration-300 flex items-center space-x-2 transform hover:scale-105 ${
                  activeTab === 'mint'
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg'
                    : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Zap className="w-4 h-4" />
                <span>Mint NFT</span>
              </button>
              <button
                onClick={() => setActiveTab('marketplace')}
                className={`px-6 py-2 rounded-full font-medium transition-all duration-300 flex items-center space-x-2 transform hover:scale-105 ${
                  activeTab === 'marketplace'
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg'
                    : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Marketplace</span>
              </button>
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-6 py-2 rounded-full font-medium transition-all duration-300 flex items-center space-x-2 transform hover:scale-105 ${
                  activeTab === 'dashboard'
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg'
                    : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Grid3X3 className="w-4 h-4" />
                <span>My Collection</span>
              </button>
            </div>
          )}

          {/* Wallet Info */}
          {account && (
            <div className="flex items-center space-x-4">
              {/* Network Status */}
              <div className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center space-x-1 ${
                isCorrectNetwork 
                  ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-600/30' 
                  : 'bg-red-600/20 text-red-400 border border-red-600/30'
              }`}>
                {isCorrectNetwork ? (
                  <Wifi className="w-3 h-3" />
                ) : (
                  <WifiOff className="w-3 h-3" />
                )}
                <span>{getNetworkName()}</span>
              </div>

              {/* Profile Settings */}
              <Dialog open={showProfile} onOpenChange={setShowProfile}>
                <DialogTrigger asChild>
                  <button className="flex items-center space-x-2 bg-white/5 backdrop-blur-sm rounded-xl px-4 py-2 border border-white/10 hover:bg-white/10 transition-colors">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                    <Settings className="w-4 h-4 text-gray-400" />
                    <span className="text-white font-medium">Profile</span>
                  </button>
                </DialogTrigger>
                <DialogContent className="bg-black/90 border-white/20 backdrop-blur-md">
                  <DialogHeader>
                    <DialogTitle className="text-white">Profile Settings</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name" className="text-white">Name</Label>
                      <Input
                        id="name"
                        placeholder="Enter your name"
                        className="bg-white/5 border-white/20 text-white"
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="email" className="text-white">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter your email"
                        className="bg-white/5 border-white/20 text-white"
                        value={profileEmail}
                        onChange={(e) => setProfileEmail(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="address" className="text-white">Wallet Address</Label>
                      <Input id="address" value={account} readOnly className="bg-white/5 border-white/20 text-white" />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setShowProfile(false)} className="text-white border-white/20 hover:bg-white/10">Cancel</Button>
                      <Button onClick={handleSaveProfile}>Save Changes</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              {/* Disconnect Button */}
              <button
                onClick={disconnectWallet}
                className="text-gray-400 hover:text-white transition-colors duration-200 p-2 hover:bg-white/5 rounded-lg"
                title="Disconnect Wallet"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
})

Navigation.displayName = 'Navigation';

export default Navigation;