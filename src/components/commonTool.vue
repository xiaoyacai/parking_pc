<template>
  <div class="box">
    <div :class="['customBtn', active ? 'full-btn' : '']">
      <el-tooltip v-if="!active" :content="title" placement="bottom">
        <div class="defaultBtn" @click="change(true)">
          <img v-if="icon" :src="icon" />
        </div>
      </el-tooltip>
      <div v-else class="activeBtn">
        <div class="title">
          <slot v-if="$slots.title" name="title"></slot>
          <div v-else class="normal">
            <img v-if="activeicon" :src="activeicon" />
            <span>{{ title }}</span>
          </div>
        </div>
        <div class="back" @click="change(false)"></div>
      </div>
    </div>
    <div v-if="active" class="customToolsPanel">
      <slot v-if="$slots.customToolsPanel" name="customToolsPanel"></slot>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'
defineProps(['title', 'icon', 'activeicon'])
const emits = defineEmits(['active', 'deactive'])
const active = ref(false)
const change = (ac: boolean) => {
  active.value = ac

  if (ac) {
    emits('active')
  }
  else {
    emits('deactive')
  }
}

function setStatus(status: boolean) {
  active.value = status
}

defineExpose({
  setStatus,
})

</script>
<style scoped lang="less">
.box {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-right: 12px;
  width: auto;
  z-index: 9999;
  pointer-events: all;
}

.customBtn {
  pointer-events: all;
  position: relative;
  max-width: 100px;
  display:  inline-block;
  transition: max-width 1s ease;
}

.full-btn {
  max-width: 600px;
}

.defaultBtn {
  width: 32px;
  height: 32px;
  margin-left: 4px;
  background: rgba(30, 37, 59, 0.42);
  border-radius: 4px;
  backdrop-filter: blur(12px);
  // padding: 8px;
  cursor: pointer;
  box-sizing: border-box;
  display: flex;
    align-items: center;
    justify-content: center;
  img {
    width: 16px;
    height: 16px;
  }
}

.defaultBtn:hover {
  transform: scale(1.1);
  transition-duration: 0.4s;
}

.activeBtn {
  width: auto;
  height: 32px;
  display: flex;
  align-items: center;
  transition: all 1s ease 0s;
  .title {
    min-width: 32px;
    min-height: 32px;
    background: rgba(30, 37, 59, 0.42);
    border-radius: 4px;
    backdrop-filter: blur(12px);
    padding: 0px 8px;

    .normal {
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: space-between;

      img {
        width: 14px;
        height: 14px;
        margin-right: 7px;
      }

      span {
        font-family: AlibabaPuHuiTi_3_55_Regular;
        font-size: 14px;
        color: #EFF2FF;
        line-height: 16px;
        text-align: left;
        font-style: normal;
        white-space: nowrap;
        overflow: hidden;
      }
    }
  }

  .back {
    width: 16px;
    height: 16px;
    margin-left: 4px;
    background-image: url('./images/返回.png');
    background-size: 100% 100%;
    background-repeat: no-repeat;

    &:hover {
      cursor: pointer;
      transform: scale(1.2)
    }
  }
}

.customToolsPanel {
  position: absolute;
  background: rgba(30, 37, 59, 0.4);
  box-shadow: 0px 4px 20px 0px rgba(69, 108, 255, 0.33);
  border-radius: 6px;
  backdrop-filter: blur(6px);
  top: 40px;
  // transform: translate(50%, 0px);
  // transform: translate(calc(-100% + var(--sibling-width)), 0px)
}
</style>
