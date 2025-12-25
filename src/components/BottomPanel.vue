<template>
  <div class="bottom-panel">
    <div class="bottom-panel-left">
      <img v-if="isMapTop" :src="smallImg" class="mode-toggle" alt="小窗模式" @click="setMapLayer(false)" />
      <img v-else :src="screenImg" class="mode-toggle" alt="全屏模式" @click="setMapLayer(true)" />

      <img v-if="!is3D" :src="img3D" alt="切换到3D" class="mode-toggle" @click="toggleScene" />
      <img v-else :src="img2D" alt="切换到2D" class="mode-toggle" @click="toggleScene" />
    </div>
  </div>
</template>

<script>
import { ref } from 'vue';
import img2D from '../assets/images/2d.png';
import img3D from '../assets/images/3d.png';
import smallImg from '../assets/images/small.png';
import screenImg from '../assets/images/screen.png';

export default {
  name: 'BottomPanel',
  emits: ['toggle-map-layer'],
  props: {
    isMapTop: {
      type: Boolean,
      default: false,
    },
    selectedDeptId: {
      type: [Number, String],
      default: null,
    },
  },
  setup(props, { emit }) {
    const is3D = ref(false);

    const setMapLayer = top => {
      emit('toggle-map-layer', top);
    };

    const toggleScene = () => {
      const WAYZMap = window.WAYZMapInstance;
      if (!WAYZMap) {
        console.warn('[BottomPanel] WAYZMap 尚未加载完成，无法切换2D/3D');
        return;
      }

      const targetScene = is3D.value ? '2d' : '3d';
      if (typeof WAYZMap.switchScene === 'function') {
        WAYZMap.switchScene(targetScene);
      } else if (typeof WAYZMap.ViewChange === 'function') {
        WAYZMap.ViewChange();
      } else {
        console.warn('[BottomPanel] 未找到 WAYZMap.switchScene / WAYZMap.ViewChange');
        return;
      }

      is3D.value = !is3D.value;
    };

    return {
      img2D,
      img3D,
      smallImg,
      screenImg,
      is3D,
      setMapLayer,
      toggleScene,
    };
  },
};
</script>

<style scoped>
.bottom-panel {
  width: 100%;
  min-height: 56px;
  flex-shrink: 0;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  pointer-events: auto;
}

.bottom-panel-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
  white-space: nowrap;
}

.bottom-panel-left img {
  width: 2.2vh;
  min-width: 24px;
  max-width: 36px;
  height: auto;
  cursor: pointer;
}

.bottom-panel-left .mode-toggle {
  width: 32px;
}
</style>
