<template>
  <div class="area-drill-wrapper">
    <el-cascader
      ref="cascaderRef"
      v-model="value"
      :options="options"
      :props="props"
      placeholder="行政区下钻"
      @change="handleChange"
      clearable
      popper-class="area-drill-popper"
    />
  </div>
</template>
<script setup lang="ts">
import { ref, nextTick } from "vue";
import * as WAYZMap from "@/assets/wayzmap.js";

const cascaderRef = ref(null);

// 使用41bd24bf7e9049a1a58a99a992067ce2的接口构建层级数据
const options = ref([
  {
    name: "尚博综合网格",
    children: [
      {
        name: "三林苑居委",
        children: [
          { name: "衡辰三林苑西区", id: 1 },
          { name: "三林苑", id: 51 },
        ],
      },
      {
        name: "安居苑居委",
        children: [{ name: "衡辰三林苑东区", id: 2 }],
      },
      {
        name: "盛源公寓居委",
        children: [
          { name: "盛源公寓", id: 13 },
          { name: "美林别墅", id: 19 },
        ],
      },
      {
        name: "凌兆新村第四居委",
        children: [
          { name: "丹桂苑", id: 15 },
          { name: "银宏新村", id: 48 },
          { name: "三林路709弄", id: 43 },
          { name: "三林路711弄", id: 46 },
        ],
      },
      {
        name: "金光新村居委",
        children: [
          { name: "锦丽新苑", id: 16 },
          { name: "金光新村", id: 54 },
        ],
      },
      {
        name: "金禾苑居委",
        children: [{ name: "金禾新苑", id: 18 }],
      },
      {
        name: "金橘苑居委",
        children: [{ name: "金橘新苑", id: 20 }],
      },
      {
        name: "凌兆新村第五居委",
        children: [
          { name: "凌兆路586弄A", id: 38 },
          { name: "凌兆路586弄B", id: 47 },
        ],
      },
      {
        name: "凌兆新村第六居委",
        children: [
          { name: "凌兆路500弄", id: 41 },
          { name: "玉兰苑", id: 44 },
          { name: "凌兆路530弄B", id: 45 },
          { name: "凌兆路530弄A", id: 49 },
        ],
      },
      {
        name: "樱桃苑居委",
        children: [{ name: "樱桃苑", id: 66 }],
      },
      {
        name: "湾流域居委",
        children: [
          { name: "湾流域（一期）", id: 67 },
          { name: "湾流域（二期）", id: 68 },
          { name: "湾流域（三期）", id: 69 },
        ],
      },
      {
        name: "尚桂苑",
        children: [
          { name: "兰庭苑", id: 53 },
          { name: "尚桂苑", id: 70 },
        ],
      },
    ],
  },
  {
    name: "永泰综合网格",
    children: [
      {
        name: "品新苑居委",
        children: [
          { name: "品珍苑", id: 4 },
          { name: "品新苑", id: 5 },
        ],
      },
      {
        name: "棕榈苑居委",
        children: [
          { name: "古银杏苑", id: 6 },
          { name: "棕榈苑", id: 58 },
        ],
      },
      {
        name: "红枫苑居委",
        children: [
          { name: "红枫苑", id: 7 },
          { name: "红柿苑", id: 59 },
        ],
      },
      {
        name: "品华苑居委",
        children: [{ name: "品华苑", id: 8 }],
      },
      {
        name: "品翠苑居委",
        children: [{ name: "银杏苑", id: 9 }],
      },
      {
        name: "金桂苑居委",
        children: [
          { name: "品诚苑", id: 10 },
          { name: "金桂苑", id: 57 },
        ],
      },
      {
        name: "翠竹苑居委",
        children: [{ name: "翠竹苑", id: 17 }],
      },
      {
        name: "金光新村一居委",
        children: [
          { name: "凌兆路726弄", id: 39 },
          { name: "凌兆路711弄", id: 56 },
        ],
      },
      {
        name: "永泰花园居委",
        children: [
          { name: "意凯家苑", id: 50 },
          { name: "永泰花苑", id: 63 },
        ],
      },
      {
        name: "金谊河畔居委",
        children: [{ name: "金谊河畔", id: 64 }],
      },
      {
        name: "金色雅筑",
        children: [{ name: "万科中林苑", id: 65 }],
      },
      {
        name: "杉林新月第一居委",
        children: [{ name: "杉林新月A", id: 62 }],
      },
      {
        name: "杉林新月第二居委",
        children: [{ name: "杉林新月B", id: 72 }],
      },
      {
        name: "新月第三居委",
        children: [{ name: "杉林新月C", id: 71 }],
      },
    ],
  },
  {
    name: "灵岩综合网格",
    children: [
      {
        name: "凌兆新村第十一居委",
        children: [
          { name: "上浦路202弄", id: 11 },
          { name: "上浦路276弄", id: 24 },
        ],
      },
      {
        name: "凌兆新村第十二居委",
        children: [{ name: "上浦路36弄", id: 12 }],
      },
      {
        name: "凌兆新村第七居委",
        children: [
          { name: "丁香苑", id: 14 },
          { name: "凌兆路396弄", id: 31 },
          { name: "凌兆路334弄", id: 32 },
          { name: "凌兆路428弄", id: 34 },
          { name: "三林路359弄", id: 35 },
          { name: "馨乐园", id: 55 },
        ],
      },
      {
        name: "凌兆新村第十五居委",
        children: [
          { name: "上浦路201弄B", id: 21 },
          { name: "上浦路201弄A", id: 26 },
        ],
      },
      {
        name: "凌兆新村第十三居委",
        children: [{ name: "上浦路69弄", id: 22 }],
      },
      {
        name: "凌兆新村第十四居委",
        children: [{ name: "上浦路165弄", id: 23 }],
      },
      {
        name: "凌兆新村第九居委",
        children: [{ name: "上浦路336、410弄", id: 25 }],
      },
      {
        name: "凌兆新村第十六居委",
        children: [
          { name: "上浦路355弄", id: 27 },
          { name: "凌兆佳苑", id: 52 },
          { name: "锦翠苑", id: 61 },
        ],
      },
      {
        name: "凌兆新村第二居委",
        children: [{ name: "凌兆二村", id: 28 }],
      },
      {
        name: "凌兆新村第一居委",
        children: [
          { name: "上浦路505、565弄", id: 29 },
          { name: "凌云公寓", id: 60 },
        ],
      },
      {
        name: "凌兆新村第十居委",
        children: [
          { name: "凌兆路256弄", id: 30 },
          { name: "凌兆路285弄", id: 37 },
        ],
      },
      {
        name: "凌兆新村第八居委",
        children: [
          { name: "凌兆路405弄", id: 33 },
          { name: "凌兆路379弄", id: 36 },
        ],
      },
      {
        name: "凌兆新村第三居委",
        children: [
          { name: "凌兆路521弄", id: 40 },
          { name: "凌兆路555弄", id: 42 },
        ],
      },
    ],
  },
]);
const props = ref({
  value: "name",
  label: "name",
  children: "children",
  checkStrictly: true,
});
const value = ref([]);
const handleChange = (val) => {
  console.log(val);
  WAYZMap.PudongGrid(false);
  WAYZMap.PudongNeighborhood(false);
  WAYZMap.PudongCommunity(false);

  if (!val || val.length === 0) {
    return;
  }

  const name = val[val.length - 1];
  if (val.length === 1) {
    WAYZMap.PudongGrid(
      true,
      {
        lineColor: "rgb(100, 30, 245)",
      },
      [name],
      true,
    );
  } else if (val.length === 2) {
    WAYZMap.PudongNeighborhood(
      true,
      {
        lineColor: "rgb(100, 30, 245)",
      },
      [name],
      true,
    );
  } else if (val.length === 3) {
    WAYZMap.PudongCommunity(
      true,
      {
        lineColor: "rgb(100, 30, 245)",
      },
      [name],
      true,
    );

    // 选择到第三级(最后一级)时,关闭下拉框
    nextTick(() => {
      if (cascaderRef.value) {
        cascaderRef.value.handleClose();
      }
    });
  }
};
</script>
<style scoped lang="less">
.area-drill-wrapper {
  display: inline-block;

  :deep(.el-cascader) {
    width: 150px;

    .el-input__wrapper {
      background: linear-gradient(180deg, #5386ad1a, #5386ad66 98.02%);
      border: 1px solid;
      border-image-source: linear-gradient(
        180deg,
        rgba(135, 198, 244, 0.2) 0%,
        rgba(135, 198, 244, 0.7) 100%
      );
      border-image-slice: 1;
      padding: 8px 12px;
      box-shadow: none;
      transition: all 0.3s ease;
    }

    .el-input__wrapper:hover {
      background: linear-gradient(180deg, #5386ad33, #5386ad88 98.02%);
    }

    .el-input__inner {
      color: #fff;
      font-size: 18px;

      &::placeholder {
        color: rgba(255, 255, 255, 0.6);
      }
    }

    .el-input__suffix {
      .el-icon {
        color: #fff;
      }
    }
  }
}
</style>
<style lang="less">
.el-cascader-panel {
  --el-cascader-menu-border: transparent;
  --el-scrollbar-hover-bg-color: transparent;
  --el-cascader-node-background-hover: transparent;
  --el-text-color-regular: #d6e8ff;
  --el-text-color-secondary: #4892f336;

  // 设置级联面板背景为透明
  background: transparent !important;

  .el-cascader-menu {
    background: transparent;
    border-right: 1px solid rgba(135, 198, 244, 0.2);
  }

  .el-cascader-node__label {
    color: #d6e8ff;
  }

  // 重置默认的 hover 样式 - 强制覆盖所有状态
  .el-cascader-menu .el-cascader-node {
    background-color: transparent !important;
    transition: background-color 0.2s ease;
  }

  // 只在实际悬停时显示效果
  .el-cascader-menu .el-cascader-node:hover {
    background-color: rgba(64, 224, 255, 0.2) !important;
  }

  // 选中的选项
  .el-cascader-menu .el-cascader-node.is-active {
    background-color: rgba(64, 224, 255, 0.3) !important;
    color: #40e0ff;
  }

  // 选中项在悬停时的样式
  .el-cascader-menu .el-cascader-node.is-active:hover {
    background-color: rgba(64, 224, 255, 0.4) !important;
  }

  // 确保展开状态不影响背景色
  .el-cascader-menu .el-cascader-node.in-active-path {
    background-color: transparent !important;
  }

  .el-cascader-menu .el-cascader-node.in-active-path:hover {
    background-color: rgba(64, 224, 255, 0.2) !important;
  }
}
</style>
