<template>
  <header class="header">
    <div class="weather-info">
      <span class="temperature">{{ temperature }}</span>
      <span>{{ weather }}</span>
      <span>{{ wind }}</span>
    </div>
    <div class="header-title">东明路街道智慧停车</div>
    <div class="weather-info">
      <span>{{ currentDate }}</span>
      <span>{{ currentTime }}</span>
    </div>
  </header>
</template>

<script>
import { ref, onMounted, onUnmounted } from "vue";
import { getRemoteWeather } from "../api/weather";

export default {
  name: "Header",
  setup() {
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
          ])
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
  text-fill-color: transparent;
  text-shadow: 0 4px 8px rgba(120, 196, 254, 0.5);
  font-family: "PangMenZhengDao1", system-ui;
  font-size: 44px;
  transform: scale(1, 0.9);
  transform-origin: center;
  letter-spacing: 8px;
  text-align: center;
  margin: 0;
  /* margin-top: 0.5rem; */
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
</style>
