<template>
  <div class="home-container">
    <div class="stats-cards">
      <div class="stat-card" :style="{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }">
        <div class="stat-content">
          <el-icon :size="40"><OfficeBuilding /></el-icon>
          <div class="stat-info">
            <span class="stat-label">隧道总数</span>
            <span class="stat-value">{{ statistics.totalTunnels }}</span>
          </div>
        </div>
      </div>
      <div class="stat-card" :style="{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }">
        <div class="stat-content">
          <el-icon :size="40"><Warning /></el-icon>
          <div class="stat-info">
            <span class="stat-label">预警隧道</span>
            <span class="stat-value">{{ statistics.warningTunnels + statistics.dangerTunnels }}</span>
          </div>
        </div>
      </div>
      <div class="stat-card" :style="{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }">
        <div class="stat-content">
          <el-icon :size="40"><Bell /></el-icon>
          <div class="stat-info">
            <span class="stat-label">待处理预警</span>
            <span class="stat-value">{{ pendingWarningsCount }}</span>
          </div>
        </div>
      </div>
      <div class="stat-card" :style="{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }">
        <div class="stat-content">
          <el-icon :size="40"><Aim /></el-icon>
          <div class="stat-info">
            <span class="stat-label">今日巡检</span>
            <span class="stat-value">12</span>
          </div>
        </div>
      </div>
    </div>

    <el-row :gutter="20" class="content-row">
      <el-col :span="16">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>隧道健康状态趋势</span>
              <el-radio-group v-model="chartType" size="small">
                <el-radio-button value="line">折线图</el-radio-button>
                <el-radio-button value="bar">柱状图</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="healthChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="chart-card">
          <template #header>
            <span>病害类型分布</span>
          </template>
          <div ref="diseaseChartRef" class="chart-container pie-chart"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="content-row">
      <el-col :span="12">
        <el-card class="list-card">
          <template #header>
            <div class="card-header">
              <span>隧道健康状态列表</span>
              <el-button type="primary" link size="small" @click="handleViewAllTunnels">查看全部</el-button>
            </div>
          </template>
          <el-table :data="tunnels" style="width: 100%">
            <el-table-column prop="name" label="隧道名称" width="120" />
            <el-table-column prop="location" label="位置" show-overflow-tooltip />
            <el-table-column prop="length" label="长度(米)" width="100" />
            <el-table-column prop="healthScore" label="健康评分" width="100">
              <template #default="{ row }">
                <el-progress
                  :percentage="row.healthScore"
                  :color="getHealthColor(row.healthScore)"
                  :stroke-width="10"
                />
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="90">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row.status)" effect="dark">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card class="list-card">
          <template #header>
            <div class="card-header">
              <span>实时风险预警</span>
              <el-badge :value="pendingWarningsCount" class="warning-badge">
                <el-icon><Bell /></el-icon>
              </el-badge>
            </div>
          </template>
          <div class="warning-list">
            <div
              v-for="warning in warnings"
              :key="warning.id"
              class="warning-item"
              :class="`level-${warning.level}`"
            >
              <div class="warning-header">
                <span class="warning-tunnel">{{ warning.tunnelName }}</span>
                <el-tag :type="getLevelType(warning.level)" effect="dark" size="small">
                  {{ getLevelText(warning.level) }}
                </el-tag>
              </div>
              <div class="warning-body">
                <div class="warning-info">
                  <el-icon><Location /></el-icon>
                  <span>{{ warning.position }}</span>
                </div>
                <div class="warning-info">
                  <el-icon><View /></el-icon>
                  <span>{{ warning.type }}</span>
                </div>
                <div class="warning-desc">
                  {{ warning.description }}
                </div>
              </div>
              <div class="warning-footer">
                <span class="warning-time">{{ warning.detectTime }}</span>
                <div class="warning-actions">
                  <el-button
                    type="primary"
                    size="small"
                    link
                    @click="handleDispose(warning)"
                  >
                    处置
                  </el-button>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog
      v-model="tunnelDetailDialogVisible"
      title="隧道健康状态列表"
      width="80%"
      :close-on-click-modal="false"
    >
      <el-table :data="tunnels" style="width: 100%">
        <el-table-column prop="id" label="编号" width="80" />
        <el-table-column prop="name" label="隧道名称" width="150" />
        <el-table-column prop="location" label="位置" show-overflow-tooltip />
        <el-table-column prop="length" label="长度(米)" width="120" />
        <el-table-column prop="healthScore" label="健康评分" width="140">
          <template #default="{ row }">
            <el-progress
              :percentage="row.healthScore"
              :color="getHealthColor(row.healthScore)"
              :stroke-width="12"
            />
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" effect="dark">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastInspectTime" label="最后巡检时间" width="180" />
      </el-table>
      <template #footer>
        <el-button @click="tunnelDetailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="disposeDialogVisible"
      title="病害预警详情与处置"
      width="80%"
      :fullscreen="false"
      class="dispose-dialog"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-card class="detail-card">
            <template #header>
              <div class="detail-header">
                <el-icon><InfoFilled /></el-icon>
                <span>基础信息</span>
              </div>
            </template>
            <el-descriptions :column="2" border>
              <el-descriptions-item label="隧道名称">
                {{ currentWarning?.tunnelName }}
              </el-descriptions-item>
              <el-descriptions-item label="预警级别">
                <el-tag :type="getLevelType(currentWarning?.level || 'low')" effect="dark">
                  {{ getLevelText(currentWarning?.level || 'low') }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="病害位置">
                {{ currentWarning?.position }}
              </el-descriptions-item>
              <el-descriptions-item label="病害类型">
                {{ currentWarning?.type }}
              </el-descriptions-item>
              <el-descriptions-item label="检测时间">
                {{ currentWarning?.detectTime }}
              </el-descriptions-item>
              <el-descriptions-item label="当前状态">
                <el-tag :type="getWarningStatusType(currentWarning?.status || 'pending')">
                  {{ getWarningStatusText(currentWarning?.status || 'pending') }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="病害描述" :span="2">
                {{ currentWarning?.description }}
              </el-descriptions-item>
            </el-descriptions>

            <el-divider />

            <el-form label-width="100px" class="dispose-form">
              <el-form-item label="处置方式">
                <el-select v-model="disposeForm.method" placeholder="请选择处置方式" style="width: 100%">
                  <el-option label="现场核实" value="verify" />
                  <el-option label="立即维修" value="repair" />
                  <el-option label="持续监测" value="monitor" />
                  <el-option label="关闭预警" value="close" />
                </el-select>
              </el-form-item>
              <el-form-item label="处置人员">
                <el-input v-model="disposeForm.person" placeholder="请输入处置人员" />
              </el-form-item>
              <el-form-item label="处置备注">
                <el-input
                  v-model="disposeForm.remark"
                  type="textarea"
                  :rows="3"
                  placeholder="请输入处置备注"
                />
              </el-form-item>
            </el-form>
          </el-card>
        </el-col>

        <el-col :span="12">
          <el-card class="detail-card">
            <template #header>
              <div class="detail-header">
                <el-icon><Cpu /></el-icon>
                <span>AI视觉分析结果</span>
              </div>
            </template>

            <div class="ai-analysis-container">
              <div class="ai-image">
                <img
                  :src="currentWarning?.image || mockAiImage"
                  alt="AI分析图像"
                  class="analysis-image"
                />
                <div class="ai-overlay">
                  <div class="ai-box" style="top: 30%; left: 25%; width: 50%; height: 40%; border-color: #f56c6c;">
                    <span class="ai-label">裂缝区域</span>
                  </div>
                </div>
              </div>

              <el-divider />

              <el-descriptions :column="1" border>
                <el-descriptions-item label="病害类型">
                  <span class="ai-value">纵向裂缝</span>
                </el-descriptions-item>
                <el-descriptions-item label="识别置信度">
                  <el-progress
                    :percentage="96.5"
                    :color="'#67C23A'"
                    :stroke-width="10"
                  />
                </el-descriptions-item>
                <el-descriptions-item label="裂缝位置">
                  <span class="ai-value">图像中央区域</span>
                </el-descriptions-item>
                <el-descriptions-item label="裂缝尺寸">
                  <span class="ai-value">长度: 120cm, 宽度: 2mm, 面积: 240cm²</span>
                </el-descriptions-item>
                <el-descriptions-item label="风险等级">
                  <el-tag type="danger" effect="dark">高风险</el-tag>
                </el-descriptions-item>
                <el-descriptions-item label="AI建议">
                  <span class="ai-suggestion">
                    建议立即安排专业人员现场核实，采用环氧树脂注浆加固，并持续监测裂缝发展情况。
                  </span>
                </el-descriptions-item>
              </el-descriptions>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <template #footer>
        <el-button @click="disposeDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitDispose">确认处置</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'
import type { DiseaseWarning, Tunnel } from '@/types'
import { mockTunnels, mockDiseaseWarnings, mockStatistics } from '@/mock/data'
import { ElMessage } from 'element-plus'

const healthChartRef = ref<HTMLElement>()
const diseaseChartRef = ref<HTMLElement>()
let healthChart: echarts.ECharts | null = null
let diseaseChart: echarts.ECharts | null = null

const chartType = ref<'line' | 'bar'>('line')
const disposeDialogVisible = ref(false)
const currentWarning = ref<DiseaseWarning | null>(null)

const tunnels = ref<Tunnel[]>(mockTunnels)
const warnings = ref<DiseaseWarning[]>(mockDiseaseWarnings)
const statistics = ref(mockStatistics)

const mockAiImage = 'https://picsum.photos/400/300?random=20'

const tunnelDetailDialogVisible = ref(false)
const currentTunnel = ref<Tunnel | null>(null)

const disposeForm = ref({
  method: '',
  person: '',
  remark: ''
})

const pendingWarningsCount = computed(() => {
  return warnings.value.filter(w => w.status === 'pending').length
})

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    good: 'success',
    warning: 'warning',
    danger: 'danger'
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    good: '良好',
    warning: '预警',
    danger: '危险'
  }
  return map[status] || '未知'
}

const getHealthColor = (score: number) => {
  if (score >= 90) return '#67C23A'
  if (score >= 80) return '#E6A23C'
  return '#F56C6C'
}

const getLevelType = (level: string) => {
  const map: Record<string, string> = {
    low: 'success',
    medium: 'warning',
    high: 'danger'
  }
  return map[level] || 'info'
}

const getLevelText = (level: string) => {
  const map: Record<string, string> = {
    low: '低风险',
    medium: '中风险',
    high: '高风险'
  }
  return map[level] || '未知'
}

const getWarningStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'danger',
    processing: 'warning',
    resolved: 'success'
  }
  return map[status] || 'info'
}

const getWarningStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    resolved: '已处理'
  }
  return map[status] || '未知'
}

const handleViewAllTunnels = () => {
  tunnelDetailDialogVisible.value = true
}

const handleDispose = (warning: DiseaseWarning) => {
  currentWarning.value = warning
  disposeForm.value = {
    method: '',
    person: '',
    remark: ''
  }
  disposeDialogVisible.value = true
}

const submitDispose = () => {
  if (!disposeForm.value.method) {
    ElMessage.warning('请选择处置方式')
    return
  }
  if (!disposeForm.value.person) {
    ElMessage.warning('请输入处置人员')
    return
  }
  ElMessage.success('处置成功')
  disposeDialogVisible.value = false
}

const initHealthChart = () => {
  if (!healthChartRef.value) return
  
  healthChart = echarts.init(healthChartRef.value)
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['病害数量', '修复数量']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: statistics.value.monthlyTrend.map(item => item.month)
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '病害数量',
        type: chartType.value,
        smooth: true,
        data: statistics.value.monthlyTrend.map(item => item.count),
        lineStyle: {
          color: '#f56c6c',
          width: 3
        },
        itemStyle: {
          color: '#f56c6c'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(245, 108, 108, 0.3)' },
            { offset: 1, color: 'rgba(245, 108, 108, 0.05)' }
          ])
        }
      },
      {
        name: '修复数量',
        type: chartType.value,
        smooth: true,
        data: statistics.value.monthlyTrend.map(item => item.repair),
        lineStyle: {
          color: '#67c23a',
          width: 3
        },
        itemStyle: {
          color: '#67c23a'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(103, 194, 58, 0.3)' },
            { offset: 1, color: 'rgba(103, 194, 58, 0.05)' }
          ])
        }
      }
    ]
  }
  
  healthChart.setOption(option)
}

const initDiseaseChart = () => {
  if (!diseaseChartRef.value) return
  
  diseaseChart = echarts.init(diseaseChartRef.value)
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    legend: {
      orient: 'vertical',
      right: 10,
      top: 'center'
    },
    series: [
      {
        name: '病害类型',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['40%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: statistics.value.diseaseTypes.map(item => ({
          name: item.name,
          value: item.value,
          itemStyle: {
            color: item.name === '纵向裂缝' ? '#667eea' :
                   item.name === '横向裂缝' ? '#f093fb' :
                   item.name === '网状裂缝' ? '#4facfe' :
                   item.name === '剥落' ? '#43e97b' : '#ffecd2'
          }
        }))
      }
    ]
  }
  
  diseaseChart.setOption(option)
}

watch(chartType, () => {
  initHealthChart()
})

onMounted(() => {
  initHealthChart()
  initDiseaseChart()
  
  window.addEventListener('resize', () => {
    healthChart?.resize()
    diseaseChart?.resize()
  })
})

onUnmounted(() => {
  healthChart?.dispose()
  diseaseChart?.dispose()
})
</script>

<style scoped lang="scss">
.home-container {
  width: 100%;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  border-radius: 12px;
  padding: 24px;
  color: #fff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: transform 0.3s, box-shadow 0.3s;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
  }

  .stat-content {
    display: flex;
    align-items: center;

    .stat-info {
      margin-left: 16px;
      display: flex;
      flex-direction: column;

      .stat-label {
        font-size: 14px;
        opacity: 0.9;
      }

      .stat-value {
        font-size: 32px;
        font-weight: 700;
        margin-top: 4px;
      }
    }
  }
}

.content-row {
  margin-bottom: 20px;
}

.chart-card {
  height: 400px;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .chart-container {
    width: 100%;
    height: 320px;
  }

  .pie-chart {
    height: 320px;
  }
}

.list-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .warning-badge {
    margin-left: 8px;
  }

  .warning-list {
    max-height: 400px;
    overflow-y: auto;

    .warning-item {
      padding: 16px;
      border-radius: 8px;
      margin-bottom: 12px;
      border-left: 4px solid #67c23a;
      background: #f5f7fa;
      transition: all 0.3s;

      &.level-medium {
        border-left-color: #e6a23c;
        background: #fdf6ec;
      }

      &.level-high {
        border-left-color: #f56c6c;
        background: #fef0f0;
      }

      &:last-child {
        margin-bottom: 0;
      }

      &:hover {
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      }

      .warning-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;

        .warning-tunnel {
          font-size: 16px;
          font-weight: 600;
          color: #303133;
        }
      }

      .warning-body {
        margin-bottom: 12px;

        .warning-info {
          display: flex;
          align-items: center;
          font-size: 14px;
          color: #606266;
          margin-bottom: 8px;

          .el-icon {
            margin-right: 8px;
          }
        }

        .warning-desc {
          font-size: 13px;
          color: #909399;
          line-height: 1.5;
        }
      }

      .warning-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .warning-time {
          font-size: 12px;
          color: #c0c4cc;
        }
      }
    }
  }
}

.detail-card {
  .detail-header {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
    font-size: 16px;

    .el-icon {
      color: #409eff;
    }
  }

  .ai-analysis-container {
    .ai-image {
      position: relative;
      width: 100%;
      height: 250px;
      border-radius: 8px;
      overflow: hidden;
      border: 1px solid #dcdfe6;

      .analysis-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .ai-overlay {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;

        .ai-box {
          position: absolute;
          border: 3px solid #409eff;
          border-radius: 4px;

          .ai-label {
            position: absolute;
            top: -28px;
            left: 0;
            background: #f56c6c;
            color: #fff;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: 500;
          }
        }
      }
    }

    .ai-value {
      color: #303133;
      font-weight: 500;
    }

    .ai-suggestion {
      color: #606266;
      line-height: 1.6;
    }
  }

  .dispose-form {
    margin-top: 16px;
  }
}
</style>
