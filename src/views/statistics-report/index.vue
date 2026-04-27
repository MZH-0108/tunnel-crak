<template>
  <div class="statistics-report-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>统计分析报表</span>
          <div class="header-actions">
            <el-select v-model="reportType" placeholder="报表类型" style="width: 150px">
              <el-option label="月度报表" value="monthly" />
              <el-option label="季度报表" value="quarterly" />
              <el-option label="年度报表" value="yearly" />
            </el-select>
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 260px"
            />
            <el-button type="primary" @click="handleGenerate">
              <el-icon><DocumentAdd /></el-icon>
              生成报表
            </el-button>
            <el-button @click="handleExport">
              <el-icon><Download /></el-icon>
              导出报表
            </el-button>
          </div>
        </div>
      </template>

      <el-row :gutter="20">
        <el-col :span="6">
          <div class="summary-card total">
            <div class="summary-icon">
              <el-icon :size="32"><Document /></el-icon>
            </div>
            <div class="summary-info">
              <span class="summary-label">总检测数</span>
              <span class="summary-value">{{ summary.total }}</span>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="summary-card disease">
            <div class="summary-icon">
              <el-icon :size="32"><Warning /></el-icon>
            </div>
            <div class="summary-info">
              <span class="summary-label">病害发现数</span>
              <span class="summary-value">{{ summary.disease }}</span>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="summary-card repair">
            <div class="summary-icon">
              <el-icon :size="32"><Tools /></el-icon>
            </div>
            <div class="summary-info">
              <span class="summary-label">已修复数</span>
              <span class="summary-value">{{ summary.repaired }}</span>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="summary-card pending">
            <div class="summary-icon">
              <el-icon :size="32"><Clock /></el-icon>
            </div>
            <div class="summary-info">
              <span class="summary-label">待修复数</span>
              <span class="summary-value">{{ summary.pending }}</span>
            </div>
          </div>
        </el-col>
      </el-row>

      <el-divider />

      <el-row :gutter="20">
        <el-col :span="12">
          <el-card shadow="hover">
            <template #header>
              <div class="chart-header">
                <span>月度病害趋势</span>
                <el-radio-group v-model="trendType" size="small">
                  <el-radio-button value="count">数量</el-radio-button>
                  <el-radio-button value="rate">修复率</el-radio-button>
                </el-radio-group>
              </div>
            </template>
            <div ref="trendChartRef" class="chart-container"></div>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card shadow="hover">
            <template #header>
              <span>病害类型分布</span>
            </template>
            <div ref="typeChartRef" class="chart-container"></div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px">
        <el-col :span="12">
          <el-card shadow="hover">
            <template #header>
              <span>隧道健康状态对比</span>
            </template>
            <div ref="healthChartRef" class="chart-container"></div>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card shadow="hover">
            <template #header>
              <span>风险等级分布</span>
            </template>
            <div ref="riskChartRef" class="chart-container"></div>
          </el-card>
        </el-col>
      </el-row>

      <el-divider />

      <div class="table-section">
        <div class="section-title">详细数据</div>
        <el-table :data="tableData" style="width: 100%" border>
          <el-table-column prop="tunnelName" label="隧道名称" align="center" />
          <el-table-column prop="totalChecks" label="检测次数" align="center" />
          <el-table-column prop="diseaseCount" label="病害发现" align="center">
            <template #default="{ row }">
              <span class="highlight danger">{{ row.diseaseCount }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="repairedCount" label="已修复" align="center">
            <template #default="{ row }">
              <span class="highlight success">{{ row.repairedCount }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="pendingCount" label="待修复" align="center">
            <template #default="{ row }">
              <span class="highlight warning">{{ row.pendingCount }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="repairRate" label="修复率" align="center" width="120">
            <template #default="{ row }">
              <el-progress
                :percentage="row.repairRate"
                :color="getRateColor(row.repairRate)"
                :stroke-width="10"
              />
            </template>
          </el-table-column>
          <el-table-column prop="healthScore" label="健康评分" align="center" width="120">
            <template #default="{ row }">
              <el-tag :type="getHealthType(row.healthScore)" effect="dark">
                {{ row.healthScore }}分
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'
import { ElMessage } from 'element-plus'
import { mockStatistics, mockTunnels } from '@/mock/data'

const reportType = ref('monthly')
const dateRange = ref<Date[]>([])
const trendType = ref('count')

const trendChartRef = ref<HTMLElement>()
const typeChartRef = ref<HTMLElement>()
const healthChartRef = ref<HTMLElement>()
const riskChartRef = ref<HTMLElement>()

let trendChart: echarts.ECharts | null = null
let typeChart: echarts.ECharts | null = null
let healthChart: echarts.ECharts | null = null
let riskChart: echarts.ECharts | null = null

const summary = ref({
  total: 156,
  disease: 48,
  repaired: 32,
  pending: 16
})

const tableData = ref(mockTunnels.map(t => ({
  tunnelName: t.name,
  totalChecks: Math.floor(Math.random() * 50) + 20,
  diseaseCount: Math.floor(Math.random() * 20) + 5,
  repairedCount: Math.floor(Math.random() * 15) + 3,
  pendingCount: Math.floor(Math.random() * 8) + 1,
  repairRate: Math.floor(Math.random() * 40) + 50,
  healthScore: t.healthScore
})))

const getRateColor = (rate: number) => {
  if (rate >= 80) return '#67c23a'
  if (rate >= 60) return '#e6a23c'
  return '#f56c6c'
}

const getHealthType = (score: number) => {
  if (score >= 90) return 'success'
  if (score >= 80) return 'warning'
  return 'danger'
}

const diseaseCountData = [12, 15, 18, 22, 20, 25, 28, 24, 26, 30, 22, 18]
const repairedCountData = [10, 12, 15, 18, 18, 22, 25, 20, 22, 26, 18, 15]
const pendingCountData = [2, 3, 3, 4, 2, 3, 3, 4, 4, 4, 4, 3]
const repairRateData = diseaseCountData.map((total, i) => 
  total > 0 ? Math.round((repairedCountData[i] / total) * 100) : 0
)

const initTrendChart = () => {
  if (!trendChartRef.value) return
  if (!trendChart) {
    trendChart = echarts.init(trendChartRef.value)
  }
  
  let option: echarts.EChartsOption
  
  if (trendType.value === 'count') {
    option = {
      tooltip: {
        trigger: 'axis',
        formatter: '{b}<br/>{a0}: {c0}个<br/>{a1}: {c1}个<br/>{a2}: {c2}个'
      },
      legend: {
        data: ['病害发现', '已修复', '待修复']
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
        data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
      },
      yAxis: {
        type: 'value',
        name: '数量'
      },
      series: [
        {
          name: '病害发现',
          type: 'line',
          smooth: true,
          data: diseaseCountData,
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
          name: '已修复',
          type: 'line',
          smooth: true,
          data: repairedCountData,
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
        },
        {
          name: '待修复',
          type: 'line',
          smooth: true,
          data: pendingCountData,
          lineStyle: {
            color: '#e6a23c',
            width: 3
          },
          itemStyle: {
            color: '#e6a23c'
          }
        }
      ]
    }
  } else {
    option = {
      tooltip: {
        trigger: 'axis',
        formatter: '{b}<br/>{a}: {c}%'
      },
      legend: {
        data: ['修复率']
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
        data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
      },
      yAxis: {
        type: 'value',
        name: '修复率',
        min: 0,
        max: 100,
        axisLabel: {
          formatter: '{value}%'
        }
      },
      series: [
        {
          name: '修复率',
          type: 'line',
          smooth: true,
          data: repairRateData,
          lineStyle: {
            color: '#409eff',
            width: 3
          },
          itemStyle: {
            color: '#409eff'
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
              { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
            ])
          },
          label: {
            show: true,
            formatter: '{c}%',
            position: 'top'
          }
        }
      ]
    }
  }
  
  trendChart.setOption(option, true)
}

const initTypeChart = () => {
  if (!typeChartRef.value) return
  typeChart = echarts.init(typeChartRef.value)
  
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
        radius: ['45%', '70%'],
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
        data: mockStatistics.diseaseTypes.map((item, index) => ({
          name: item.name,
          value: item.value,
          itemStyle: {
            color: ['#667eea', '#f093fb', '#4facfe', '#43e97b', '#ffecd2'][index]
          }
        }))
      }
    ]
  }
  
  typeChart.setOption(option)
}

const initHealthChart = () => {
  if (!healthChartRef.value) return
  healthChart = echarts.init(healthChartRef.value)
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: mockStatistics.tunnelNames,
      axisLabel: {
        rotate: 30
      }
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 100,
      axisLabel: {
        formatter: '{value}分'
      }
    },
    series: [
      {
        name: '健康评分',
        type: 'bar',
        barWidth: '50%',
        data: mockStatistics.tunnelHealth.map((score, index) => ({
          value: score,
          itemStyle: {
            color: score >= 90 ? '#67c23a' : score >= 80 ? '#e6a23c' : '#f56c6c',
            borderRadius: [8, 8, 0, 0]
          }
        })),
        label: {
          show: true,
          position: 'top',
          formatter: '{c}分'
        }
      }
    ]
  }
  
  healthChart.setOption(option)
}

const initRiskChart = () => {
  if (!riskChartRef.value) return
  riskChart = echarts.init(riskChartRef.value)
  
  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'item'
    },
    legend: {
      top: 'bottom'
    },
    series: [
      {
        name: '风险等级',
        type: 'pie',
        radius: ['40%', '70%'],
        center: ['50%', '45%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: true,
          formatter: '{b}: {c} ({d}%)'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 'bold'
          }
        },
        data: [
          { value: 8, name: '高风险', itemStyle: { color: '#f56c6c' } },
          { value: 15, name: '中风险', itemStyle: { color: '#e6a23c' } },
          { value: 25, name: '低风险', itemStyle: { color: '#67c23a' } }
        ]
      }
    ]
  }
  
  riskChart.setOption(option)
}

const handleGenerate = () => {
  ElMessage.success('报表已生成')
}

const handleExport = () => {
  ElMessage.success('正在导出报表...')
}

watch(trendType, () => {
  initTrendChart()
})

onMounted(() => {
  initTrendChart()
  initTypeChart()
  initHealthChart()
  initRiskChart()
  
  window.addEventListener('resize', () => {
    trendChart?.resize()
    typeChart?.resize()
    healthChart?.resize()
    riskChart?.resize()
  })
})

onUnmounted(() => {
  trendChart?.dispose()
  typeChart?.dispose()
  healthChart?.dispose()
  riskChart?.dispose()
})
</script>

<style scoped lang="scss">
.statistics-report-container {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-actions {
      display: flex;
      gap: 12px;
      align-items: center;
    }
  }

  .summary-card {
    padding: 20px;
    border-radius: 12px;
    display: flex;
    align-items: center;

    &.total {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    &.disease {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    }

    &.repair {
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
    }

    &.pending {
      background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
    }

    .summary-icon {
      width: 60px;
      height: 60px;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
    }

    .summary-info {
      margin-left: 16px;
      display: flex;
      flex-direction: column;

      .summary-label {
        font-size: 14px;
        color: rgba(255, 255, 255, 0.85);
      }

      .summary-value {
        font-size: 32px;
        font-weight: 700;
        color: #fff;
        margin-top: 4px;
      }
    }
  }

  .chart-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .chart-container {
    width: 100%;
    height: 320px;
  }

  .section-title {
    font-size: 18px;
    font-weight: 600;
    margin-bottom: 16px;
    color: #303133;
    padding-left: 12px;
    border-left: 4px solid #409eff;
  }

  .highlight {
    font-weight: 600;
    font-size: 16px;

    &.danger {
      color: #f56c6c;
    }

    &.success {
      color: #67c23a;
    }

    &.warning {
      color: #e6a23c;
    }
  }
}
</style>
