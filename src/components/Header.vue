<template>
  <header class="header">
    <template v-if="parkingDetail">
      <div class="parking-detail-left">
        <button class="back-btn" @click="handleBack">
          <img :src="backIcon" alt="返回" class="back-icon" />
        </button>
        <div class="parking-name">
          {{ parkingDetail.parking?.pName || "停车场" }}
        </div>
      </div>
    </template>
    <template v-else>
      <div class="weather-info">
        <span class="temperature">{{ temperature }}</span>
        <span>{{ weather }}</span>
        <span>{{ wind }}</span>
      </div>
    </template>

    <div class="header-title">东明路街道智慧停车</div>

    <div class="weather-info right-info">
      <span>{{ currentDate }}</span>
      <span>{{ currentTime }}</span>
    </div>
  </header>
</template>

<script>
import { ref, onMounted, onUnmounted } from "vue";
import { getRemoteWeather } from "../api/weather";
import backIcon from "../assets/images/6bfe3d6327ff76397febc22d26e36630.png";

export default {
  name: "Header",
  props: {
    parkingDetail: {
      type: Object,
      default: null,
    },
  },
  emits: ["exit-parking-detail"],
  setup(props, { emit }) {
    const temperature = ref("5°C");
    const weather = ref("晴天");
    const wind = ref("东风2级");
    const currentDate = ref("");
    const currentTime = ref("");
    let timer = null;
    let weatherTimer = null;
    let weatherInFlight = false;

    const updateDateTime = () => {
      const now = new Date();
      currentDate.value = now.toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      });
      currentTime.value = now.toLocaleTimeString("zh-CN", {
        hour12: false,
      });
    };

    const normalizeTemperature = (value) => {
      if (value === undefined || value === null) return null;
      const str = String(value).trim();
      if (!str) return null;
      if (/℃|°C/.test(str)) return str.replace("°C", "℃");
      const num = Number(str);
      if (Number.isFinite(num)) return `${num}℃`;
      return str;
    };

    const pickFirst = (obj, keys) => {
      if (!obj || typeof obj !== "object") return undefined;
      for (const key of keys) {
        const v = obj[key];
        if (v !== undefined && v !== null && String(v).trim() !== "") return v;
      }
      return undefined;
    };

    const applyWeatherResponse = (res) => {
      const toObject = (value) => (Array.isArray(value) ? value[0] : value);
      const candidates = [
        toObject(res),
        toObject(res?.data),
        toObject(res?.data?.data),
        toObject(res?.data?.[0]),
        toObject(res?.result),
        toObject(res?.result?.data),
        toObject(res?.payload),
        toObject(res?.payload?.data),
      ];

      for (const obj of candidates) {
        const temp = normalizeTemperature(
          pickFirst(obj, [
            "temperature",
            "temp",
            "tmp",
            "t",
            "wendu",
            "tempC",
            "temp_c",
          ]),
        );
        if (temp) temperature.value = temp;

        const w = pickFirst(obj, [
          "weather",
          "weatherText",
          "text",
          "type",
          "tq",
        ]);
        if (w) weather.value = String(w);

        const wi = pickFirst(obj, [
          "wind",
          "windText",
          "wind_direction",
          "windDirection",
          "windDir",
          "fengxiang",
        ]);
        const wl = pickFirst(obj, [
          "wind_strength",
          "windLevel",
          "windPower",
          "fengli",
        ]);
        if (wi && wl) wind.value = `${wi}${wl}`;
        else if (wi) wind.value = String(wi);
        else if (wl) wind.value = String(wl);

        if (temp || w || wi || wl) return;
      }
    };

    const refreshWeather = async () => {
      if (weatherInFlight) return;
      weatherInFlight = true;
      try {
        const res = await getRemoteWeather();
        console.log(res, "天气");

        applyWeatherResponse(res);
      } catch (e) {
        // 保留上次展示值即可
        console.warn("[weather] fetch failed", e);
      } finally {
        weatherInFlight = false;
      }
    };

    onMounted(() => {
      updateDateTime();
      timer = setInterval(updateDateTime, 1000);
      refreshWeather();
      weatherTimer = setInterval(refreshWeather, 10 * 60 * 1000);
    });

    const handleBack = () => {
      console.log("[Header] 点击返回");
      emit("exit-parking-detail");
    };

    onUnmounted(() => {
      if (timer) {
        clearInterval(timer);
      }
      if (weatherTimer) {
        clearInterval(weatherTimer);
      }
    });

    return {
      weather,
      currentDate,
      currentTime,
      temperature,
      wind,
      handleBack,
      backIcon,
    };
  },
};
</script>

<style scoped>
.header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 0 30px;
  background: url("../assets/images/header.png") no-repeat center center;
  width: 100%;
  height: 10%;
  flex-shrink: 0;
}

.header-title {
  width: 33%;
  display: block;
  background: linear-gradient(180deg, #ffffff 39.07%, #ffffff 82.25%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 4px 8px rgba(120, 196, 254, 0.5);
  font-family: "PangMenZhengDao1", system-ui;
  font-size: 44px;
  transform: scale(1, 0.9);
  transform-origin: center;
  letter-spacing: 8px;
  text-align: center;
  margin: 0;
  position: relative;
  pointer-events: auto;
  cursor: pointer;
  padding-top: 1%;
}

.weather-info {
  display: flex;
  padding-top: 0.8%;
  font-weight: 700;
  gap: 20px;
  font-size: 20px;
  color: #ffffff;
  min-width: 300px;
}

.parking-detail-left {
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 48px;
}

.weather-info.right-info {
  justify-content: flex-end;
  margin-right: 0px;
}

.weather-icon {
  font-size: 24px;
}

.weather-text {
  font-weight: 500;
}

.title {
  flex: 1;
  text-align: center;
}

.main-title {
  font-size: 32px;
  font-weight: bold;
  color: #40e0ff;
  text-shadow: 0 0 20px rgba(64, 224, 255, 0.8);
  letter-spacing: 2px;
  margin: 0;
  text-align: center;
  width: 100%;
}

.datetime {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
  font-size: 16px;
  color: #fff;
}

.date {
  font-weight: 500;
  color: #40e0ff;
}

.time {
  font-size: 18px;
  font-weight: bold;
  color: #00ff88;
  text-shadow: 0 0 10px rgba(0, 255, 136, 0.6);
}

.parking-detail-header {
  display: flex;
  align-items: center;
  gap: 20px;
  width: 100%;
  height: 100%;
  padding: 0 30px;
  box-sizing: border-box;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: linear-gradient(
    135deg,
    rgba(60, 224, 206, 0.2),
    rgba(60, 224, 206, 0.1)
  );
  border: 1px solid rgba(60, 224, 206, 0.4);
  border-radius: 4px;
  color: #3cdace;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  outline: none;
}

.back-icon {
  width: 20px;
  height: 20px;
  object-fit: contain;
}

.back-btn:hover {
  background: linear-gradient(
    135deg,
    rgba(60, 224, 206, 0.3),
    rgba(60, 224, 206, 0.2)
  );
  border-color: rgba(60, 224, 206, 0.6);
  transform: translateX(-2px);
}

.back-btn:active {
  transform: translateX(-1px);
}

.parking-name {
  font-size: 20px;
  font-weight: 500;
  color: #fff;
  letter-spacing: 1px;
  text-shadow: 0 2px 8px rgba(60, 224, 206, 0.3);
}
</style>
