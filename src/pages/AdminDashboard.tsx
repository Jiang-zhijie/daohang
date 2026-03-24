import React, { useState, useEffect } from 'react';
import { MapPin, Save, Share2, Image as ImageIcon, Phone, Navigation, Info, QrCode } from 'lucide-react';
import Map from '../components/Map';
import { QRCodeCanvas } from 'qrcode.react';

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [shopData, setShopData] = useState({
    name: '',
    description: '',
    address: '',
    phone: '',
    guideText: '',
    photos: '',
    latitude: 39.9042, // Default to Beijing
    longitude: 116.4074,
  });
  // Ensure we generate the public 'ais-pre-' URL for sharing, not the protected 'ais-dev-' URL
  const getPublicUrl = () => {
    const origin = window.location.origin;
    if (origin.includes('ais-dev-')) {
      return origin.replace('ais-dev-', 'ais-pre-');
    }
    return origin;
  };
  
  const shareUrl = getPublicUrl();

  useEffect(() => {
    const fetchShop = async () => {
      try {
        const res = await fetch('/api/shop');
        if (res.ok) {
          const data = await res.json();
          if (data) {
            setShopData({
              name: data.name || '',
              description: data.description || '',
              address: data.address || '',
              phone: data.phone || '',
              guideText: data.guideText || '',
              photos: data.photos ? data.photos.join(', ') : '',
              latitude: data.latitude || 39.9042,
              longitude: data.longitude || 116.4074,
            });
          }
        }
      } catch (err) {
        console.error("Error fetching shop data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchShop();
  }, []);

  const handleSave = async () => {
    if (!shopData.name) {
      alert("请输入店铺名称 (Please enter shop name)");
      return;
    }
    setSaving(true);
    try {
      const photosArray = shopData.photos.split(',').map(s => s.trim()).filter(s => s.length > 0);
      const res = await fetch('/api/shop', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: shopData.name,
          description: shopData.description,
          address: shopData.address,
          phone: shopData.phone,
          guideText: shopData.guideText,
          photos: photosArray,
          latitude: shopData.latitude,
          longitude: shopData.longitude,
        })
      });
      if (!res.ok) throw new Error("Failed to save");
      alert("保存成功！(Saved successfully!)");
    } catch (error) {
      console.error("Error saving shop:", error);
      alert("保存失败，请重试。(Failed to save, please try again.)");
    } finally {
      setSaving(false);
    }
  };

  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setShopData(prev => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          }));
        },
        (error) => {
          console.error("Error getting location:", error);
          alert("无法获取位置，请确保已授权定位权限。(Unable to get location, please ensure permissions are granted.)");
        }
      );
    } else {
      alert("您的浏览器不支持地理位置功能。(Geolocation is not supported by this browser.)");
    }
  };

  const handleMapClick = (lat: number, lng: number) => {
    setShopData(prev => ({ ...prev, latitude: lat, longitude: lng }));
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#07C160]"></div></div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-12 font-sans">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#07C160]">
            <MapPin size={24} />
            <span className="font-bold text-xl text-gray-900">店铺设置 (免登录版)</span>
          </div>
          <a href="/" target="_blank" rel="noreferrer" className="text-sm text-[#07C160] font-medium hover:underline">
            预览顾客视角 &rarr;
          </a>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Form Section */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Info size={20} className="text-[#07C160]" />
                基本信息
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">店铺名称 *</label>
                  <input
                    type="text"
                    value={shopData.name}
                    onChange={e => setShopData({...shopData, name: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#07C160] focus:border-[#07C160] outline-none transition-all"
                    placeholder="例如：张记老面馆"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">详细地址</label>
                  <input
                    type="text"
                    value={shopData.address}
                    onChange={e => setShopData({...shopData, address: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#07C160] focus:border-[#07C160] outline-none transition-all"
                    placeholder="例如：朝阳区建国路88号"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">联系电话</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Phone size={16} className="text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={shopData.phone}
                      onChange={e => setShopData({...shopData, phone: e.target.value})}
                      className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#07C160] focus:border-[#07C160] outline-none transition-all"
                      placeholder="例如：13800138000"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">寻店指引 (给顾客的提示)</label>
                  <textarea
                    value={shopData.guideText}
                    onChange={e => setShopData({...shopData, guideText: e.target.value})}
                    rows={3}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#07C160] focus:border-[#07C160] outline-none transition-all resize-none"
                    placeholder="例如：从地铁B口出来左转，看到大榕树后往巷子里走50米即到。"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">店铺照片 (图片网址，用逗号分隔)</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 pt-3 pointer-events-none">
                      <ImageIcon size={16} className="text-gray-400" />
                    </div>
                    <textarea
                      value={shopData.photos}
                      onChange={e => setShopData({...shopData, photos: e.target.value})}
                      rows={2}
                      className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#07C160] focus:border-[#07C160] outline-none transition-all resize-none"
                      placeholder="https://example.com/photo1.jpg, https://example.com/photo2.jpg"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">您可以上传图片到图床后将链接粘贴在此处。</p>
                </div>
              </div>
            </div>
            
            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full bg-[#07C160] hover:bg-[#06ad56] disabled:bg-green-400 text-white font-semibold py-3 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Save size={20} />
              {saving ? '保存中...' : '保存店铺信息'}
            </button>
          </div>

          {/* Map & Share Section */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Navigation size={20} className="text-[#07C160]" />
                  地图定位
                </h2>
                <button
                  onClick={getLocation}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-medium py-2 px-4 rounded-lg transition-colors flex items-center gap-2"
                >
                  <MapPin size={16} />
                  获取当前位置
                </button>
              </div>
              <p className="text-sm text-gray-500 mb-4">点击地图即可手动调整店铺位置。</p>
              
              <div className="h-[400px] rounded-xl overflow-hidden border border-gray-200">
                <Map 
                  latitude={shopData.latitude} 
                  longitude={shopData.longitude} 
                  shopName={shopData.name || "您的店铺"}
                  onLocationSelect={handleMapClick}
                />
              </div>
              
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <span className="text-xs text-gray-500 block mb-1">纬度 (Latitude)</span>
                  <span className="font-mono text-sm text-gray-800">{shopData.latitude.toFixed(6)}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <span className="text-xs text-gray-500 block mb-1">经度 (Longitude)</span>
                  <span className="font-mono text-sm text-gray-800">{shopData.longitude.toFixed(6)}</span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl shadow-sm border border-green-100 p-6">
              <h2 className="text-lg font-semibold text-green-900 mb-2 flex items-center gap-2">
                <QrCode size={20} className="text-[#07C160]" />
                分享给顾客 (微信扫码即可打开)
              </h2>
              <p className="text-sm text-green-700 mb-4">您可以截图保存下方二维码，发给顾客或打印贴在店外。顾客使用微信扫一扫即可直接打开导航页面。</p>
              
              <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                <Info className="text-red-500 shrink-0 mt-0.5" size={20} />
                <div>
                  <h3 className="text-red-800 font-bold text-sm mb-1">⚠️ 扫码前必读（为什么扫码打不开？）</h3>
                  <p className="text-red-700 text-sm">
                    由于系统安全限制，您必须先点击页面右上角的 <strong>【Share】(分享)</strong> 按钮将应用公开，下方的二维码和链接才会真正生效！否则扫码会显示无法打开。
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-8">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-green-200">
                  <QRCodeCanvas value={shareUrl} size={160} level="H" fgColor="#000000" />
                </div>
                
                <div className="flex-1 w-full space-y-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={shareUrl}
                      className="flex-1 bg-white px-4 py-3 rounded-xl border border-green-200 text-gray-700 font-mono text-sm focus:outline-none"
                    />
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(shareUrl);
                        alert("链接已复制！(Link copied!)");
                      }}
                      className="bg-[#07C160] hover:bg-[#06ad56] text-white font-medium py-3 px-6 rounded-xl transition-colors whitespace-nowrap"
                    >
                      复制链接
                    </button>
                  </div>
                  <p className="text-xs text-gray-500">
                    * 提示：这个链接在微信内打开体验最佳，就像小程序一样。
                  </p>
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </main>
    </div>
  );
}

