<template>
  <div class="disease-archive-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>病害历史档案</span>
          <div class="header-actions">
            <el-select v-model="searchForm.tunnelId" placeholder="选择隧道" clearable style="width: 180px">
              <el-option
                v-for="tunnel in tunnels"
                :key="tunnel.id"
                :label="tunnel.name"
                :value="tunnel.id"
              />
            </el-select>
            <el-date-picker
              v-model="searchForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="width: 260px"
            />
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>
              搜索
            </el-button>
            <el-button @click="handleReset">
              <el-icon><Refresh /></el-icon>
              重置
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="filteredRecords" style="width: 100%" row-key="id">
        <el-table-column type="expand">
          <template #default="{ row }">
            <el-descriptions :column="3" border size="small">
              <el-descriptions-item label="隧道名称">{{ row.tunnelName }}</el-descriptions-item>
              <el-descriptions-item label="病害位置">{{ row.position }}</el-descriptions-item>
              <el-descriptions-item label="病害类型">{{ row.type }}</el-descriptions-item>
              <el-descriptions-item label="风险等级">
                <el-tag
                  :type="row.level === '重度' ? 'danger' : row.level === '中度' ? 'warning' : 'success'"
                  effect="dark"
                  size="small"
                >
                  {{ row.level }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="发现时间">{{ row.detectTime }}</el-descriptions-item>
              <el-descriptions-item label="修复时间">{{ row.repairTime || '-' }}</el-descriptions-item>
              <el-descriptions-item label="修复方法" :span="2">{{ row.repairMethod || '-' }}</el-descriptions-item>
              <el-descriptions-item label="当前状态">
                <el-tag :type="row.status === 'repaired' ? 'success' : 'warning'" effect="dark" size="small">
                  {{ getStatusText(row.status) }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="病害描述" :span="3">{{ row.description }}</el-descriptions-item>
            </el-descriptions>
          </template>
        </el-table-column>
        <el-table-column prop="id" label="档案编号" width="100" />
        <el-table-column prop="tunnelName" label="隧道名称" width="120" />
        <el-table-column prop="position" label="病害位置" show-overflow-tooltip />
        <el-table-column prop="type" label="病害类型" width="100" />
        <el-table-column prop="level" label="风险等级" width="90">
          <template #default="{ row }">
            <el-tag
              :type="row.level === '重度' ? 'danger' : row.level === '中度' ? 'warning' : 'success'"
              effect="dark"
              size="small"
            >
              {{ row.level }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="detectTime" label="发现时间" width="160" />
        <el-table-column prop="repairTime" label="修复时间" width="160">
          <template #default="{ row }">
            {{ row.repairTime || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" effect="dark" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleViewDetail(row)">详情</el-button>
            <el-button type="success" link @click="handleExport(row)">导出</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="filteredRecords.length"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      />
    </el-card>

    <el-dialog
      v-model="detailDialogVisible"
      title="档案详情"
      width="900px"
    >
      <el-descriptions :column="2" border v-if="currentRecord">
        <el-descriptions-item label="隧道名称">{{ currentRecord.tunnelName }}</el-descriptions-item>
        <el-descriptions-item label="病害位置">{{ currentRecord.position }}</el-descriptions-item>
        <el-descriptions-item label="病害类型">{{ currentRecord.type }}</el-descriptions-item>
        <el-descriptions-item label="风险等级">
          <el-tag
            :type="currentRecord.level === '重度' ? 'danger' : currentRecord.level === '中度' ? 'warning' : 'success'"
            effect="dark"
          >
            {{ currentRecord.level }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="发现时间">{{ currentRecord.detectTime }}</el-descriptions-item>
        <el-descriptions-item label="修复时间">{{ currentRecord.repairTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="修复方法" :span="2">
          {{ currentRecord.repairMethod || '未修复' }}
        </el-descriptions-item>
        <el-descriptions-item label="当前状态" :span="2">
          <el-tag :type="getStatusType(currentRecord.status)" effect="dark">
            {{ getStatusText(currentRecord.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="病害描述" :span="2">
          {{ currentRecord.description }}
        </el-descriptions-item>
      </el-descriptions>

      <el-divider />

      <div v-if="currentRecord?.status === 'repaired'">
        <div class="section-title">修复记录</div>
        <el-timeline>
          <el-timeline-item
            v-for="(activity, index) in repairHistory"
            :key="index"
            :timestamp="activity.timestamp"
            placement="top"
            :type="activity.type"
          >
            <el-card>
              <h4>{{ activity.title }}</h4>
              <p>{{ activity.description }}</p>
              <p class="operator">操作人：{{ activity.operator }}</p>
            </el-card>
          </el-timeline-item>
        </el-timeline>
      </div>

      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="handlePrint">打印档案</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { DiseaseRecord, Tunnel } from '@/types'
import { mockDiseaseRecords, mockTunnels } from '@/mock/data'

const searchForm = ref({
  tunnelId: '',
  dateRange: ''
})

const currentPage = ref(1)
const pageSize = ref(10)
const detailDialogVisible = ref(false)
const currentRecord = ref<DiseaseRecord | null>(null)

const tunnels = ref<Tunnel[]>(mockTunnels)
const records = ref<DiseaseRecord[]>([...mockDiseaseRecords])

const repairHistory = ref([
  {
    timestamp: '2024-03-20 14:30:00',
    title: '修复完成并验收',
    description: '裂缝已成功修复，经专业人员验收合格',
    operator: '李工',
    type: 'success'
  },
  {
    timestamp: '2024-03-18 09:00:00',
    title: '开始修复工作',
    description: '采用环氧树脂注浆方法进行修复',
    operator: '王工',
    type: 'primary'
  },
  {
    timestamp: '2024-03-15 10:30:00',
    title: '病害发现并记录',
    description: '发现长1.5m，宽2mm的纵向裂缝',
    operator: '张工',
    type: 'warning'
  }
])

const filteredRecords = computed(() => {
  let result = records.value
  
  if (searchForm.value.tunnelId) {
    result = result.filter(r => r.tunnelId === searchForm.value.tunnelId)
  }
  
  return result
})

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    unrepaired: 'danger',
    repairing: 'warning',
    repaired: 'success'
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    unrepaired: '未修复',
    repairing: '修复中',
    repaired: '已修复'
  }
  return map[status] || '未知'
}

const handleSearch = () => {
  currentPage.value = 1
  ElMessage.success('搜索完成')
}

const handleReset = () => {
  searchForm.value = {
    tunnelId: '',
    dateRange: ''
  }
  currentPage.value = 1
  ElMessage.info('已重置搜索条件')
}

const handleViewDetail = (record: DiseaseRecord) => {
  currentRecord.value = record
  detailDialogVisible.value = true
}

const handleExport = (record: DiseaseRecord) => {
  ElMessage.success(`正在导出档案 ${record.id}...`)
}

const handlePrint = () => {
  ElMessage.success('正在打印档案...')
}
</script>

<style scoped lang="scss">
.disease-archive-container {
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
    margin-bottom: 20px;
    color: #303133;
  }

  .operator {
    margin-top: 8px;
    color: #909399;
    font-size: 12px;
  }
}
</style>
