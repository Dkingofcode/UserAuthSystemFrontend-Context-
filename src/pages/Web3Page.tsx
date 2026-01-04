// src/pages/Web3Page.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
//import { useAppDispatch, useAppSelector } from '../app/hooks';
import useAuth from '../hooks/useAuth';
// import { logoutUser } from '../features/auth/authThunks';
// import { selectUser } from '../features/auth/authSlice';
 import ProtectedFeature from '../components/common/ProtectedFeature';

const Web3Page = () => {
  //const dispatch = useAppDispatch();
  const navigate = useNavigate();
  //const user = useAppSelector(selectUser);

  const [walletAddress, setWalletAddress] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [balance, setBalance] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [error, setError] = useState('');

  // Check if MetaMask is installed
  const isMetaMaskInstalled = () => {
    return typeof window.ethereum !== 'undefined';
  };

  // Connect wallet
  const connectWallet = async () => {
    if (!isMetaMaskInstalled()) {
      setError('MetaMask is not installed. Please install it to continue.');
      return;
    }

    setIsConnecting(true);
    setError('');

    try {
      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      const address = accounts[0];
      setWalletAddress(address);

      // Get balance
      const balanceWei = await window.ethereum.request({
        method: 'eth_getBalance',
        params: [address, 'latest'],
      });
      const balanceEth = parseInt(balanceWei, 16) / 1e18;
      setBalance(balanceEth.toFixed(4));

      // Get chain ID
      const chain = await window.ethereum.request({
        method: 'eth_chainId',
      });
      setChainId(parseInt(chain, 16));

      // Optional: Save wallet to backend
      // await api.patch('/users/wallet', { walletAddress: address });

    } catch (err) {
      console.error('Error connecting wallet:', err);
      setError(err.message || 'Failed to connect wallet');
    } finally {
      setIsConnecting(false);
    }
  };

  // Disconnect wallet
  const disconnectWallet = () => {
    setWalletAddress('');
    setBalance(null);
    setChainId(null);
  };

  // Listen for account changes
  useEffect(() => {
    if (isMetaMaskInstalled()) {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length === 0) {
          disconnectWallet();
        } else {
          setWalletAddress(accounts[0]);
        }
      });

      window.ethereum.on('chainChanged', () => {
        window.location.reload();
      });
    }

    return () => {
      if (isMetaMaskInstalled()) {
        window.ethereum.removeListener('accountsChanged', () => {});
        window.ethereum.removeListener('chainChanged', () => {});
      }
    };
  }, []);

  // Get chain name
  const getChainName = (id) => {
    const chains = {
      1: 'Ethereum Mainnet',
      5: 'Goerli Testnet',
      11155111: 'Sepolia Testnet',
      137: 'Polygon Mainnet',
      80001: 'Mumbai Testnet',
      56: 'BSC Mainnet',
      97: 'BSC Testnet',
    };
    return chains[id] || `Chain ID: ${id}`;
  };

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  return (
    <ProtectedFeature requireVerified={true} user={user}>
      <div className="min-h-screen bg-gray-100">
        {/* Navbar */}
        <nav className="bg-white shadow-md">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-blue-600">Web3 Dashboard</h1>
              <button
                onClick={() => navigate('/dashboard')}
                className="text-gray-600 hover:text-gray-800"
              >
                ← Back to Dashboard
              </button>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition-colors"
            >
              Logout
            </button>
          </div>
        </nav>

        {/* Main Content */}
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            {/* Welcome Card */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h2 className="text-3xl font-bold mb-2">
                Web3 Capabilities 🚀
              </h2>
              <p className="text-gray-600">
                Connect your crypto wallet to access blockchain features.
              </p>
            </div>

            {/* Wallet Connection Card */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h3 className="text-xl font-bold mb-4 text-gray-800">
                Wallet Connection
              </h3>

              {!walletAddress ? (
                <div className="text-center py-8">
                  {!isMetaMaskInstalled() ? (
                    <>
                      <div className="mb-4">
                        <svg 
                          className="mx-auto h-16 w-16 text-gray-400" 
                          fill="none" 
                          viewBox="0 0 24 24" 
                          stroke="currentColor"
                        >
                          <path 
                            strokeLinecap="round" 
                            strokeLinejoin="round" 
                            strokeWidth={2} 
                            d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" 
                          />
                        </svg>
                      </div>
                      <h4 className="text-lg font-semibold mb-2">
                        MetaMask Not Detected
                      </h4>
                      <p className="text-gray-600 mb-4">
                        Please install MetaMask to connect your wallet.
                      </p>
                      <a
                        href="https://metamask.io/download/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors font-medium"
                      >
                        Install MetaMask
                      </a>
                    </>
                  ) : (
                    <>
                      <div className="mb-4">
                        <svg 
                          className="mx-auto h-16 w-16 text-blue-500" 
                          fill="none" 
                          viewBox="0 0 24 24" 
                          stroke="currentColor"
                        >
                          <path 
                            strokeLinecap="round" 
                            strokeLinejoin="round" 
                            strokeWidth={2} 
                            d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" 
                          />
                        </svg>
                      </div>
                      <h4 className="text-lg font-semibold mb-2">
                        Connect Your Wallet
                      </h4>
                      <p className="text-gray-600 mb-4">
                        Connect your MetaMask wallet to access Web3 features.
                      </p>
                      <button
                        onClick={connectWallet}
                        disabled={isConnecting}
                        className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
                      >
                        {isConnecting ? 'Connecting...' : 'Connect Wallet'}
                      </button>
                    </>
                  )}

                  {error && (
                    <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                      {error}
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  {/* Connected Wallet Info */}
                  <div className="bg-green-50 border-l-4 border-green-400 p-4 mb-4">
                    <div className="flex items-center">
                      <svg 
                        className="h-5 w-5 text-green-400 mr-2" 
                        viewBox="0 0 20 20" 
                        fill="currentColor"
                      >
                        <path 
                          fillRule="evenodd" 
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" 
                          clipRule="evenodd" 
                        />
                      </svg>
                      <span className="font-medium text-green-800">Wallet Connected</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Address
                      </label>
                      <div className="flex items-center justify-between">
                        <code className="text-sm text-gray-800">
                          {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                        </code>
                        <button
                          onClick={() => navigator.clipboard.writeText(walletAddress)}
                          className="text-blue-500 hover:text-blue-600 text-sm"
                        >
                          Copy Full Address
                        </button>
                      </div>
                    </div>

                    {balance !== null && (
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Balance
                        </label>
                        <p className="text-2xl font-bold text-gray-800">
                          {balance} ETH
                        </p>
                      </div>
                    )}

                    {chainId && (
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Network
                        </label>
                        <p className="text-gray-800 font-medium">
                          {getChainName(chainId)}
                        </p>
                      </div>
                    )}

                    <button
                      onClick={disconnectWallet}
                      className="w-full bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition-colors"
                    >
                      Disconnect Wallet
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Features Card */}
            {walletAddress && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h4 className="text-lg font-bold mb-3 text-gray-800">
                    NFT Gallery
                  </h4>
                  <p className="text-gray-600 mb-4 text-sm">
                    View and manage your NFT collection.
                  </p>
                  <button className="w-full bg-purple-500 text-white py-2 rounded hover:bg-purple-600 transition-colors">
                    View NFTs
                  </button>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                  <h4 className="text-lg font-bold mb-3 text-gray-800">
                    Token Swap
                  </h4>
                  <p className="text-gray-600 mb-4 text-sm">
                    Swap tokens directly from your wallet.
                  </p>
                  <button className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition-colors">
                    Swap Tokens
                  </button>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                  <h4 className="text-lg font-bold mb-3 text-gray-800">
                    DeFi Dashboard
                  </h4>
                  <p className="text-gray-600 mb-4 text-sm">
                    Track your DeFi positions and yields.
                  </p>
                  <button className="w-full bg-green-500 text-white py-2 rounded hover:bg-green-600 transition-colors">
                    View DeFi
                  </button>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                  <h4 className="text-lg font-bold mb-3 text-gray-800">
                    Send Crypto
                  </h4>
                  <p className="text-gray-600 mb-4 text-sm">
                    Send tokens to any address.
                  </p>
                  <button className="w-full bg-indigo-500 text-white py-2 rounded hover:bg-indigo-600 transition-colors">
                    Send Tokens
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </ProtectedFeature>
  );
};

export default Web3Page;