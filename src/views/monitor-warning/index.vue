<template>
  <div class="monitor-warning-container">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card warning-card">
          <div class="stat-content">
            <div class="stat-icon warning">
              <el-icon :size="36"><Bell /></el-icon>
            </div>
            <div class="stat-info">
              <span class="stat-label">待处理预警</span>
              <span class="stat-value">{{ statistics.pending }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card danger-card">
          <div class="stat-content">
            <div class="stat-icon danger">
              <el-icon :size="36"><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <span class="stat-label">高风险预警</span>
              <span class="stat-value">{{ statistics.highRisk }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card processing-card">
          <div class="stat-content">
            <div class="stat-icon processing">
              <el-icon :size="36"><Loading /></el-icon>
            </div>
            <div class="stat-info">
              <span class="stat-label">处理中</span>
              <span class="stat-value">{{ statistics.processing }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card resolved-card">
          <div class="stat-content">
            <div class="stat-icon resolved">
              <el-icon :size="36"><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <span class="stat-label">已处理</span>
              <span class="stat-value">{{ statistics.resolved }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card style="margin-top: 20px">
      <template #header>
        <div class="card-header">
          <span>预警列表</span>
          <div class="header-actions">
            <el-select v-model="filterLevel" placeholder="风险等级" clearable style="width: 120px">
              <el-option label="高风险" value="high" />
              <el-option label="中风险" value="medium" />
              <el-option label="低风险" value="low" />
            </el-select>
            <el-select v-model="filterStatus" placeholder="处理状态" clearable style="width: 120px">
              <el-option label="待处理" value="pending" />
              <el-option label="处理中" value="processing" />
              <el-option label="已处理" value="resolved" />
            </el-select>
            <el-button type="danger" @click="handleBatchNotify">
              <el-icon><Message /></el-icon>
              批量通知
            </el-button>
          </div>
        </div>
      </template>

      <el-table
        :data="filteredWarnings"
        style="width: 100%"
        :row-class-name="getRowClassName"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="预警编号" width="100" />
        <el-table-column prop="tunnelName" label="隧道名称" width="120" />
        <el-table-column prop="position" label="预警位置" show-overflow-tooltip />
        <el-table-column prop="type" label="病害类型" width="100" />
        <el-table-column prop="level" label="风险等级" width="90">
          <template #default="{ row }">
            <el-tag
              :type="getLevelType(row.level)"
              effect="dark"
              size="small"
            >
              {{ getLevelText(row.level) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="detectTime" label="预警时间" width="160" />
        <el-table-column prop="status" label="处理状态" width="90">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" effect="dark" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="warning"
              link
              @click="handleDispose(row)"
            >
              处置
            </el-button>
            <el-button type="success" link @click="handleNotify(row)">通知</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50]"
        :total="filteredWarnings.length"
        layout="total, sizes, prev, pager, next"
        class="pagination"
      />
    </el-card>

    <el-dialog
      v-model="detailDialogVisible"
      title="预警详情"
      width="800px"
    >
      <el-descriptions :column="2" border v-if="currentWarning">
        <el-descriptions-item label="预警编号">{{ currentWarning.id }}</el-descriptions-item>
        <el-descriptions-item label="隧道名称">{{ currentWarning.tunnelName }}</el-descriptions-item>
        <el-descriptions-item label="预警位置">{{ currentWarning.position }}</el-descriptions-item>
        <el-descriptions-item label="病害类型">{{ currentWarning.type }}</el-descriptions-item>
        <el-descriptions-item label="风险等级">
          <el-tag
            :type="getLevelType(currentWarning.level)"
            effect="dark"
          >
            {{ getLevelText(currentWarning.level) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="处理状态">
          <el-tag :type="getStatusType(currentWarning.status)" effect="dark">
            {{ getStatusText(currentWarning.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="预警时间" :span="2">
          {{ currentWarning.detectTime }}
        </el-descriptions-item>
        <el-descriptions-item label="预警描述" :span="2">
          {{ currentWarning.description }}
        </el-descriptions-item>
      </el-descriptions>

      <el-divider />

      <div v-if="currentWarning?.status !== 'resolved'">
        <div class="section-title">处置信息</div>
        <el-form label-width="100px">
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
      </div>

      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
        <el-button
          v-if="currentWarning?.status !== 'resolved'"
          type="primary"
          @click="handleSubmitDispose"
        >
          确认处置
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { DiseaseWarning } from '@/types'
import { mockDiseaseWarnings } from '@/mock/data'

const filterLevel = ref<string>('')
const filterStatus = ref<string>('')
const currentPage = ref(1)
const pageSize = ref(10)
const detailDialogVisible = ref(false)
const currentWarning = ref<DiseaseWarning | null>(null)

const warnings = ref<DiseaseWarning[]>([...mockDiseaseWarnings])

const statistics = ref({
  pending: 0,
  highRisk: 0,
  processing: 0,
  resolved: 0
})

const disposeForm = ref({
  method: '',
  person: '',
  remark: ''
})

const updateStatistics = () => {
  statistics.value.pending = warnings.value.filter(w => w.status === 'pending').length
  statistics.value.highRisk = warnings.value.filter(w => w.level === 'high').length
  statistics.value.processing = warnings.value.filter(w => w.status === 'processing').length
  statistics.value.resolved = warnings.value.filter(w => w.status === 'resolved').length
}

updateStatistics()

const filteredWarnings = computed(() => {
  let result = warnings.value
  
  if (filterLevel.value) {
    result = result.filter(w => w.level === filterLevel.value)
  }
  
  if (filterStatus.value) {
    result = result.filter(w => w.status === filterStatus.value)
  }
  
  return result
})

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

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'danger',
    processing: 'warning',
    resolved: 'success'
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    resolved: '已处理'
  }
  return map[status] || '未知'
}

const getRowClassName = ({ row }: { row: DiseaseWarning }) => {
  if (row.level === 'high' && row.status === 'pending') {
    return 'warning-row'
  }
  return ''
}

const handleView = (warning: DiseaseWarning) => {
  currentWarning.value = warning
  disposeForm.value = { method: '', person: '', remark: '' }
  detailDialogVisible.value = true
}

const handleDispose = (warning: DiseaseWarning) => {
  currentWarning.value = warning
  disposeForm.value = { method: '', person: '', remark: '' }
  detailDialogVisible.value = true
}

const handleNotify = (warning: DiseaseWarning) => {
  ElMessage.success(`已向相关人员发送通知：预警 ${warning.id}`)
}

const handleBatchNotify = () => {
  ElMessage.success('批量通知已发送')
}

const handleSubmitDispose = () => {
  if (!disposeForm.value.method || !disposeForm.value.person) {
    ElMessage.warning('请填写处置方式和处置人员')
    return
  }
  
  if (currentWarning.value) {
    const index = warnings.value.findIndex(w => w.id === currentWarning.value!.id)
    if (index > -1) {
      if (disposeForm.value.method === 'close') {
        warnings.value[index].status = 'resolved'
      } else {
        warnings.value[index].status = 'processing'
      }
    }
    updateStatistics()
    ElMessage.success('处置成功')
    detailDialogVisible.value = false
  }
}
</script>

<style scoped lang="scss">
.monitor-warning-container {
  .stat-card {
    border-radius: 8px;
    overflow: hidden;

    .stat-content {
      display: flex;
      align-items: center;
      padding: 10px 0;

      .stat-icon {
        width: 70px;
        height: 70px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;

        &.warning {
          background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%);
        }

        &.danger {
          background: linear-gradient(135deg, #ff6b6b 0%, #ffa502 100%);
        }

        &.processing {
          background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
        }

        &.resolved {
          background: linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%);
        }
      }

      .stat-info {
        margin-left: 16px;
        display: flex;
        flex-direction: column;

        .stat-label {
          font-size: 14px;
          color: #909399;
        }

        .stat-value {
          font-size: 28px;
          font-weight: 700;
          margin-top: 4px;
          color: #303133;
        }
      }
    }
  }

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

  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }

  .section-title {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 16px;
    color: #303133;
  }
}

:deep(.warning-row) {
  background-color: #fef0f0 !important;
}
</style>
