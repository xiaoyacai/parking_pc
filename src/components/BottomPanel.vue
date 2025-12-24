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
  display: flex;
  justify-content: flex-end;
  align-items: center;

}

.bottom-panel-left {

  width: fit-content;
  display: flex;
  cursor: pointer;
  gap: 10px;
  align-items: center;
  justify-content: flex-end;
}

.bottom-panel-left img {
  width: 28px;
  height: auto;
}

.bottom-panel-left .mode-toggle {
  width: 32px;
}

/* @media (max-width: 1280px),
(max-height: 900px) {
  .bottom-panel {
    padding: 8px;
  }

  .bottom-panel-left img {
    width: 24px;
  }

  .bottom-panel-left .mode-toggle {
    width: 28px;
  }
} */
</style>
