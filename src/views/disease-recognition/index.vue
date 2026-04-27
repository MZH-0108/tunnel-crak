<template>
  <div class="disease-recognition-container">
    <el-row :gutter="20">
      <el-col :span="14">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>图像识别</span>
              <div class="header-actions">
                <el-upload
                  ref="uploadRef"
                  :auto-upload="false"
                  :limit="1"
                  accept=".jpg,.jpeg,.png"
                  :on-change="handleUploadChange"
                  :show-file-list="false"
                >
                  <el-button type="primary">
                    <el-icon><Upload /></el-icon>
                    上传图像
                  </el-button>
                </el-upload>
                <el-button @click="handleCamera">
                  <el-icon><Camera /></el-icon>
                  摄像头采集
                </el-button>
              </div>
            </div>
          </template>

          <div class="image-area">
            <div v-if="!currentImage" class="image-placeholder">
              <el-icon :size="80" color="#c0c4cc"><Picture /></el-icon>
              <p>请上传图像或使用摄像头采集</p>
              <p class="tip">支持 JPG、PNG 格式</p>
            </div>
            <div v-else class="image-container">
              <img :src="currentImage" alt="待识别图像" class="target-image" />
              <div v-if="analysisResult" class="overlay">
                <div
                  v-for="(box, index) in analysisResult.boxes"
                  :key="index"
                  class="detection-box"
                  :style="{
                    left: box.x + '%',
                    top: box.y + '%',
                    width: box.width + '%',
                    height: box.height + '%',
                    borderColor: box.level === 'high' ? '#f56c6c' : box.level === 'medium' ? '#e6a23c' : '#67c23a'
                  }"
                >
                  <span class="box-label">{{ box.label }}</span>
                  <span class="box-confidence">{{ box.confidence }}%</span>
                </div>
              </div>
            </div>
          </div>

          <el-divider />

          <div class="action-area">
            <el-button
              type="primary"
              size="large"
              :loading="analyzing"
              :disabled="!currentImage"
              @click="handleAnalyze"
            >
              <el-icon><MagicStick /></el-icon>
              开始识别
            </el-button>
            <el-button
              size="large"
              :disabled="!currentImage"
              @click="handleReset"
            >
              <el-icon><Refresh /></el-icon>
              重置
            </el-button>
          </div>
        </el-card>
      </el-col>

      <el-col :span="10">
        <el-card>
          <template #header>
            <span>AI识别结果</span>
          </template>

          <div v-if="!analysisResult" class="no-result">
            <el-icon :size="60" color="#c0c4cc"><Search /></el-icon>
            <p>上传图像后点击开始识别</p>
          </div>

          <div v-else class="result-area">
            <el-descriptions :column="1" border>
              <el-descriptions-item label="病害类型">
                <el-tag :type="getDiseaseType(analysisResult.diseaseType)" effect="dark">
                  {{ analysisResult.diseaseType }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="识别置信度">
                <el-progress
                  :percentage="analysisResult.confidence"
                  :color="analysisResult.confidence >= 90 ? '#67c23a' : '#e6a23c'"
                  :stroke-width="12"
                />
              </el-descriptions-item>
              <el-descriptions-item label="检测数量">
                <span class="highlight">{{ analysisResult.detectionCount }}</span> 处病害
              </el-descriptions-item>
              <el-descriptions-item label="风险等级">
                <el-tag
                  :type="analysisResult.riskLevel === 'high' ? 'danger' : analysisResult.riskLevel === 'medium' ? 'warning' : 'success'"
                  effect="dark"
                  size="large"
                >
                  {{ getRiskText(analysisResult.riskLevel) }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="病害详情">
                <ul class="detail-list">
                  <li v-for="(detail, index) in analysisResult.details" :key="index">
                    <el-icon><Dot /></el-icon>
                    {{ detail }}
                  </li>
                </ul>
              </el-descriptions-item>
            </el-descriptions>

            <el-divider />

            <div class="recommendation">
              <div class="recommendation-header">
                <el-icon color="#409eff"><InfoFilled /></el-icon>
                <span>处理建议</span>
              </div>
              <div class="recommendation-content">
                {{ analysisResult.recommendation }}
              </div>
            </div>

            <el-divider />

            <div class="result-actions">
              <el-button type="primary" @click="handleSave">
                <el-icon><DocumentAdd /></el-icon>
                保存记录
              </el-button>
              <el-button type="warning" @click="handleReport">
                <el-icon><Warning /></el-icon>
                生成预警
              </el-button>
              <el-button @click="handleExport">
                <el-icon><Download /></el-icon>
                导出报告
              </el-button>
            </div>
          </div>
        </el-card>

        <el-card style="margin-top: 20px">
          <template #header>
            <span>历史识别记录</span>
          </template>
          <el-table :data="historyList" style="width: 100%" size="small">
            <el-table-column prop="time" label="时间" width="160" />
            <el-table-column prop="type" label="病害类型" />
            <el-table-column prop="risk" label="风险">
              <template #default="{ row }">
                <el-tag :type="row.risk === 'high' ? 'danger' : row.risk === 'medium' ? 'warning' : 'success'" size="small">
                  {{ getRiskText(row.risk) }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const currentImage = ref<string | null>(null)
const analyzing = ref(false)
const analysisResult = ref<any>(null)

const historyList = ref([
  { time: '2024-04-26 14:30:25', type: '纵向裂缝', risk: 'high' },
  { time: '2024-04-26 10:15:32', type: '横向裂缝', risk: 'medium' },
  { time: '2024-04-25 16:42:10', type: '网状裂缝', risk: 'low' },
  { time: '2024-04-25 09:20:45', type: '剥落', risk: 'low' },
  { time: '2024-04-24 15:08:30', type: '渗漏水', risk: 'medium' }
])

const getDiseaseType = (type: string) => {
  const map: Record<string, string> = {
    '纵向裂缝': 'danger',
    '横向裂缝': 'warning',
    '网状裂缝': 'success',
    '剥落': 'info',
    '渗漏水': 'warning'
  }
  return map[type] || 'info'
}

const getRiskText = (risk: string) => {
  const map: Record<string, string> = {
    high: '高风险',
    medium: '中风险',
    low: '低风险'
  }
  return map[risk] || '未知'
}

const handleUploadChange = (file: any) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    currentImage.value = e.target?.result as string
    analysisResult.value = null
  }
  reader.readAsDataURL(file.raw)
}

const handleCamera = () => {
  ElMessage.info('摄像头采集功能')
}

const handleAnalyze = () => {
  if (!currentImage.value) return
  analyzing.value = true
  
  setTimeout(() => {
    analysisResult.value = {
      diseaseType: '纵向裂缝',
      confidence: 96.5,
      detectionCount: 2,
      riskLevel: 'high',
      boxes: [
        { x: 25, y: 30, width: 50, height: 40, label: '纵向裂缝', confidence: 96, level: 'high' },
        { x: 60, y: 50, width: 25, height: 30, label: '细小裂纹', confidence: 85, level: 'low' }
      ],
      details: [
        '主裂缝长度约 120cm，宽度约 2mm',
        '裂缝方向与隧道轴向平行',
        '存在轻微渗漏水痕迹',
        '附近混凝土表面有风化迹象'
      ],
      recommendation: '建议立即安排专业人员现场核实，采用环氧树脂注浆加固，并持续监测裂缝发展情况。该裂缝位于拱顶位置，存在结构安全隐患，需优先处理。'
    }
    analyzing.value = false
    ElMessage.success('识别完成')
  }, 2500)
}

const handleReset = () => {
  currentImage.value = null
  analysisResult.value = null
}

const handleSave = () => {
  ElMessage.success('保存成功')
}

const handleReport = () => {
  ElMessage.success('已生成预警')
}

const handleExport = () => {
  ElMessage.success('导出成功')
}
</script>

<style scoped lang="scss">
.disease-recognition-container {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-actions {
      display: flex;
      gap: 12px;
    }
  }

  .image-area {
    min-height: 400px;
    border: 2px dashed #dcdfe6;
    border-radius: 8px;
    background: #fafafa;
    display: flex;
    align-items: center;
    justify-content: center;

    .image-placeholder {
      display: flex;
      flex-direction: column;
      align-items: center;
      color: #909399;

      p {
        margin-top: 16px;
        font-size: 16px;
      }

      .tip {
        font-size: 14px;
        color: #c0c4cc;
        margin-top: 8px;
      }
    }

    .image-container {
      position: relative;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;

      .target-image {
        max-width: 100%;
        max-height: 380px;
        border-radius: 4px;
      }

      .overlay {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;

        .detection-box {
          position: absolute;
          border: 3px solid;
          border-radius: 4px;
          background: rgba(0, 0, 0, 0.1);

          .box-label {
            position: absolute;
            top: -24px;
            left: -3px;
            background: inherit;
            border-color: inherit;
            color: #fff;
            padding: 2px 8px;
            border-radius: 4px 4px 0 0;
            font-size: 12px;
            font-weight: 600;
            background: #f56c6c;
          }

          .box-confidence {
            position: absolute;
            bottom: -20px;
            right: 0;
            font-size: 11px;
            color: #606266;
            font-weight: 500;
          }
        }
      }
    }
  }

  .action-area {
    display: flex;
    justify-content: center;
    gap: 20px;
    padding-top: 10px;
  }

  .no-result {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 60px 0;
    color: #909399;

    p {
      margin-top: 16px;
    }
  }

  .result-area {
    .highlight {
      font-size: 20px;
      font-weight: 700;
      color: #f56c6c;
    }

    .detail-list {
      list-style: none;
      margin: 0;
      padding: 0;

      li {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
        color: #606266;

        &:last-child {
          margin-bottom: 0;
        }
      }
    }

    .recommendation {
      .recommendation-header {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 600;
        margin-bottom: 12px;
      }

      .recommendation-content {
        background: #ecf5ff;
        padding: 16px;
        border-radius: 8px;
        color: #606266;
        line-height: 1.8;
        border-left: 4px solid #409eff;
      }
    }

    .result-actions {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }
  }
}
</style>
