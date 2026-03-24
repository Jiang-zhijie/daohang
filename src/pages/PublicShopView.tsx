import React, { useState, useEffect } from 'react';
import { MapPin, Phone, Navigation, Info, Image as ImageIcon, ExternalLink, Map as MapIcon, Compass, LocateFixed } from 'lucide-react';
import Map from '../components/Map';

function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return d;
}

function deg2rad(deg: number) {
  return deg * (Math.PI / 180);
}

export default function PublicShopView() {
  const [loading, setLoading] = useState(true);
  const [shopData, setShopData] = useState<any>(null);
  const [error, setError] = useState('');
  
  const [customerLoc, setCustomerLoc] = useState<{lat: number, lng: number} | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    const fetchShop = async () => {
      try {
        const res = await fetch('/api/shop');
        if (res.ok) {
          const data = await res.json();
          if (data) {
            setShopData(data);
          } else {
            setError('未找到该店铺信息，请先在后台设置。(Shop not found, please set it up first.)');
          }
        } else {
          setError('加载失败，请重试。(Failed to load, please try again.)');
        }
      } catch (err) {
        console.error("Error fetching shop:", err);
        setError('加载失败，请重试。(Failed to load, please try again.)');
      } finally {
        setLoading(false);
      }
    };

    fetchShop();
  }, []);

  const handleGetLocation = () => {
    setLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setCustomerLoc({ lat: latitude, lng: longitude });
          if (shopData) {
            const dist = getDistanceFromLatLonInKm(latitude, longitude, shopData.latitude, shopData.longitude);
            setDistance(dist);
          }
          setLocating(false);
        },
        (err) => {
          console.error(err);
          alert('无法获取您的位置，请确保微信/浏览器已开启定位权限。');
          setLocating(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      alert('您的设备不支持定位。');
      setLocating(false);
    }
  };

  const openMap = (type: 'tencent' | 'google' | 'apple' | 'gaode' | 'baidu') => {
    if (!shopData) return;
    const { latitude, longitude, name, address } = shopData;
    
    let url = '';
    switch (type) {
      case 'tencent':
        // Tencent Map is native to WeChat and works best inside it
        // We use the standard web URL which WeChat handles well, or falls back to browser
        url = `https://apis.map.qq.com/uri/v1/routeplan?type=drive&to=${encodeURIComponent(name || '目标位置')}&tocoord=${latitude},${longitude}&policy=1&referer=shopfinder`;
        
        // If we want to try opening the mini program directly (requires specific setup)
        // url = `weixin://dl/business/?t=...`; 
        
        // A common fallback for WeChat is to use the map.qq.com URL directly
        url = `https://map.qq.com/nav/drive#routes/page?ep=${latitude},${longitude}&epname=${encodeURIComponent(name || '目标位置')}`;
        break;
      case 'gaode':
        url = `https://uri.amap.com/navigation?to=${longitude},${latitude},${encodeURIComponent(name || '目标位置')}&mode=car`;
        break;
      case 'baidu':
        url = `http://api.map.baidu.com/direction?destination=latlng:${latitude},${longitude}|name:${encodeURIComponent(name || '目标位置')}&mode=driving&region=${encodeURIComponent(address || '全国')}&output=html`;
        break;
      case 'apple':
        url = `http://maps.apple.com/?daddr=${latitude},${longitude}&dirflg=d`;
        break;
      case 'google':
        url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
        break;
    }
    
    if (url) {
      window.open(url, '_blank');
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#07C160]"></div></div>;
  }

  if (error || !shopData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Info size={32} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">出错了</h1>
          <p className="text-gray-500 mb-8">{error}</p>
          <a
            href="/edit"
            className="block w-full bg-[#07C160] hover:bg-[#06ad56] text-white font-semibold py-3 px-4 rounded-xl transition-colors"
          >
            去设置店铺信息
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24 font-sans">
      {/* Header Image / Map Area */}
      <div className="relative h-64 sm:h-80 w-full bg-gray-200">
        {shopData.photos && shopData.photos.length > 0 ? (
          <img 
            src={shopData.photos[0]} 
            alt={shopData.name} 
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80';
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <ImageIcon size={48} />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <h1 className="text-3xl font-bold mb-2 shadow-sm">{shopData.name}</h1>
          {shopData.address && (
            <p className="text-white/90 flex items-center gap-2 text-sm sm:text-base">
              <MapPin size={16} />
              {shopData.address}
            </p>
          )}
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 -mt-6 relative z-10">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-6">
          
          {/* Distance & Location Action */}
          <div className="mb-6 flex flex-col items-center justify-center p-4 bg-green-50 rounded-xl border border-green-100">
            {distance !== null ? (
              <div className="text-center">
                <p className="text-sm text-green-800 mb-1">距离您当前位置大约</p>
                <p className="text-3xl font-bold text-[#07C160]">
                  {distance < 1 ? `${Math.round(distance * 1000)} 米` : `${distance.toFixed(1)} 公里`}
                </p>
              </div>
            ) : (
              <button 
                onClick={handleGetLocation}
                disabled={locating}
                className="flex items-center gap-2 text-[#07C160] font-medium py-2 px-4 rounded-full bg-white shadow-sm border border-green-200 hover:bg-green-50 transition-colors"
              >
                {locating ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#07C160]"></div>
                ) : (
                  <LocateFixed size={20} />
                )}
                {locating ? '定位中...' : '获取我的位置，查看距离'}
              </button>
            )}
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            <button 
              onClick={() => openMap('tencent')}
              className="flex flex-col items-center justify-center gap-2 bg-[#07C160] hover:bg-[#06ad56] text-white p-4 rounded-xl transition-colors shadow-sm"
            >
              <Navigation size={24} />
              <span className="font-medium text-sm">腾讯地图导航</span>
            </button>
            
            {shopData.phone ? (
              <a 
                href={`tel:${shopData.phone}`}
                className="flex flex-col items-center justify-center gap-2 bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 p-4 rounded-xl transition-colors"
              >
                <Phone size={24} />
                <span className="font-medium text-sm">拨打电话</span>
              </a>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 bg-gray-50 text-gray-400 p-4 rounded-xl border border-gray-100">
                <Phone size={24} />
                <span className="font-medium text-sm">暂无电话</span>
              </div>
            )}
          </div>

          {/* Guide Text */}
          {shopData.guideText && (
            <div className="mb-8 bg-amber-50 border border-amber-100 rounded-xl p-4">
              <h3 className="text-amber-800 font-semibold flex items-center gap-2 mb-2">
                <Info size={18} />
                寻店指引
              </h3>
              <p className="text-amber-900 text-sm leading-relaxed whitespace-pre-line">
                {shopData.guideText}
              </p>
            </div>
          )}

          {/* Map View */}
          <div className="mb-8">
            <h3 className="text-gray-900 font-semibold mb-3 flex items-center gap-2">
              <MapPin size={18} className="text-gray-400" />
              位置预览
            </h3>
            <div className="h-48 sm:h-64 rounded-xl overflow-hidden border border-gray-200 shadow-inner relative z-0">
              <Map 
                latitude={shopData.latitude} 
                longitude={shopData.longitude} 
                shopName={shopData.name}
                interactive={false}
                zoom={15}
                customerLocation={customerLoc}
              />
            </div>
          </div>

          {/* More Navigation Options */}
          <div>
            <h3 className="text-gray-900 font-semibold mb-3 text-sm">更多导航方式</h3>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => openMap('gaode')} className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-3 rounded-lg flex items-center gap-1 transition-colors">
                <Compass size={14} /> 高德地图
              </button>
              <button onClick={() => openMap('baidu')} className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-3 rounded-lg flex items-center gap-1 transition-colors">
                <MapIcon size={14} /> 百度地图
              </button>
              <button onClick={() => openMap('apple')} className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-3 rounded-lg flex items-center gap-1 transition-colors">
                <Navigation size={14} /> 苹果地图
              </button>
              <button onClick={() => openMap('google')} className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-3 rounded-lg flex items-center gap-1 transition-colors">
                <ExternalLink size={14} /> Google Maps
              </button>
            </div>
          </div>

        </div>
      </main>
      
      {/* Fixed Bottom CTA */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50">
        <div className="max-w-3xl mx-auto flex gap-3">
          <button 
            onClick={() => openMap('tencent')}
            className="flex-1 bg-[#07C160] hover:bg-[#06ad56] text-white font-semibold py-3 px-4 rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
          >
            <Navigation size={20} />
            一键导航到店
          </button>
        </div>
      </div>
    </div>
  );
}
