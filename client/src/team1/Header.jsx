import { useState, useRef, useEffect, useMemo } from "react";

const Header = () => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [activeTab, setActiveTab] = useState("Бүгд");
  const panelRef = useRef(null);

  const notifications = [
    {
      id: 1,
      type: "Лаборатор",
      text: "F.ITM301 лабораторын ажил илгээгдлээ.",
      time: "10 мин",
    },
    {
      id: 2,
      type: "Семинар",
      text: "F.IT43 семинарын ажил дээр шинэ мэдэгдэл ирлээ.",
      time: "20 мин",
    },
    {
      id: 3,
      type: "Бие даалт",
      text: "F.ITM294 бие даалт 2 илгээгдлээ.",
      time: "1 цаг",
    },
    {
      id: 4,
      type: "Deadline",
      text: "Даалгаврын хугацаа дуусахад ойртож байна.",
      time: "2 цаг",
    },
    {
      id: 5,
      type: "Deadline",
      text: "Семинарын хугацаа өнөөдөр 23:59-д дуусна.",
      time: "3 цаг",
    },
  ];

  const tabs = ["Бүгд", "Лаборатор", "Семинар", "Бие даалт", "Deadline"];

  const filteredNotifications = useMemo(() => {
    if (activeTab === "Бүгд") return notifications;
    return notifications.filter((item) => item.type === activeTab);
  }, [activeTab]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };

    if (showNotifications) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showNotifications]);

  const getCardStyle = (type) => {
    switch (type) {
      case "Лаборатор":
        return "bg-blue-100 border-blue-200";
      case "Семинар":
        return "bg-purple-100 border-purple-200";
      case "Бие даалт":
        return "bg-green-100 border-green-200";
      case "Deadline":
        return "bg-orange-100 border-orange-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  const getTypeStyle = (type) => {
    switch (type) {
      case "Лаборатор":
        return "text-blue-700";
      case "Семинар":
        return "text-purple-700";
      case "Бие даалт":
        return "text-green-700";
      case "Deadline":
        return "text-orange-700";
      default:
        return "text-gray-700";
    }
  };

  return (
    <div className="w-full h-[86px] bg-gradient-to-r from-[#c9d8ef] to-[#2f6fe7] rounded-tr-[34px] flex items-center justify-between px-5 relative">
      <div className="flex items-center gap-4">
        <img src="/team1/logo.png" className="w-[34px]" />
        <h1 className="text-[22px] font-bold text-[#2d64c8]">
          Цахим хичээлийн систем
        </h1>
      </div>

      <div className="relative">
        <img
          src="/team1/bell.png"
          className="w-[28px] cursor-pointer"
          onClick={() => setShowNotifications((prev) => !prev)}
        />

        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
          {notifications.length}
        </span>

        {showNotifications && (
          <div
            ref={panelRef}
            className="absolute right-0 top-[40px] w-[420px] bg-white rounded-xl shadow-lg border z-50 overflow-hidden"
          >
            <div className="px-4 py-3 border-b">
              <h3 className="font-bold">Мэдэгдэл</h3>
            </div>

            <div className="px-4 pt-3 pb-2 border-b flex gap-4 flex-wrap text-sm">
              {tabs.map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`pb-1 ${
                      isActive
                        ? "font-semibold text-black border-b-2 border-black"
                        : "text-gray-600 hover:text-black"
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            <div className="max-h-[350px] overflow-y-auto p-3 space-y-3 bg-gray-50">
              {filteredNotifications.length > 0 ? (
                filteredNotifications.map((item) => (
                  <div
                    key={item.id}
                    className={`border rounded-lg p-3 shadow-sm ${getCardStyle(
                      item.type
                    )}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div
                          className={`font-semibold text-sm ${getTypeStyle(
                            item.type
                          )}`}
                        >
                          {item.type}
                        </div>
                        <div className="text-sm text-gray-700 mt-1">
                          {item.text}
                        </div>
                      </div>
                      <div className="text-xs text-gray-500 whitespace-nowrap">
                        {item.time}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-sm text-gray-400 p-2">
                  Энэ төрөлд мэдэгдэл алга.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Header;