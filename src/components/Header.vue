<template>
  <header class="header">
    <div class="weather-info">
      <span class="temperature">{{ temperature }}</span>
      <span>{{ weather }}</span>
      <span>{{ wind }}</span>
    </div>
    <h1 class="header-title">东明路街道智慧停车</h1>
    <div class="weather-info">
      <span>{{ currentDate }}</span>
      <span>{{ currentTime }}</span>
    </div>
  </header>
</template>

<script>
import { ref, onMounted, onUnmounted } from 'vue';

export default {
  name: 'Header',
  setup() {
    const temperature = ref('28℃');
    const weather = ref(' 阴天');
    const wind = ref('东南风2级');
    const currentDate = ref('');
    const currentTime = ref('');
    let timer = null;

    const updateDateTime = () => {
      const now = new Date();
      currentDate.value = now.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
      currentTime.value = now.toLocaleTimeString('zh-CN', {
        hour12: false,
      });
    };

    onMounted(() => {
      updateDateTime();
      timer = setInterval(updateDateTime, 1000);
    });

    onUnmounted(() => {
      if (timer) {
        clearInterval(timer);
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
  align-items: center;
  justify-content: space-between;
  padding: 0 30px;
  background: url('../assets/images/header.png') no-repeat center center;
  width: 100%;
  height: 90px;
  min-height: 90px;
  flex-shrink: 0;
  padding-bottom: 1%;
}

.header-title {
  font-family: 'CustomFont', sans-serif;
  font-size: 36px;
  font-weight: 300;
  letter-spacing: 3px;
  /* 文字渐变效果：从上往下垂直渐变 #fafcfd 到 #7fc4e8 */
  background: linear-gradient(180deg, #fafcfd 0%, #7fc4e8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  /* 备用颜色（如果渐变不支持时） */
  color: #fafcfd;
  text-shadow: 0 0px 2px rgba(255, 255, 255, 0.3),
    /* 第一层投影：轻微向下 */ 0 0 0 rgba(255, 255, 255, 0.4),
    /* 第二层投影：中等向下 */ 0 0 0 rgba(255, 255, 255, 0.5),
    /* 第三层投影：主要向下 */ 0 2px 4px #78c4fe, /* 第四层投影：更深向下 */ 0 0 0 #78c4fe,
    /* 蓝色发光效果 */ 0 0 0 rgba(120, 196, 254, 0.6); /* 柔和的蓝色发光 */
}

.weather-info {
  display: flex;
  align-items: center;
  font-weight: 600;
  gap: 2rem;
  font-size: 16px;
  color: #ffffff;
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

/* 笔记本等较小屏幕（例如 1272x602）高度缩小 */
@media (max-width: 1280px), (max-height: 900px) {
  .header {
    height: 50px;
    min-height: 50px;
    padding-bottom: 0;
  }
  .header-title {
    font-size: 26px;
  }
  .weather-info {
    font-size: 12px;
    gap: 1.2rem;
  }
}
</style>
