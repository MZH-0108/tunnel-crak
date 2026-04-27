<template>
  <div class="disease-management-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>病害诊治管理</span>
          <div class="header-actions">
            <el-select v-model="filterStatus" placeholder="全部状态" clearable style="width: 150px">
              <el-option label="未修复" value="unrepaired" />
              <el-option label="修复中" value="repairing" />
              <el-option label="已修复" value="repaired" />
            </el-select>
            <el-button type="primary" @click="handleExportAll">
              <el-icon><Download /></el-icon>
              导出列表
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="filteredRecords" style="width: 100%">
        <el-table-column prop="id" label="记录编号" width="100" />
        <el-table-column prop="tunnelName" label="隧道名称" width="120" />
        <el-table-column prop="position" label="病害位置" show-overflow-tooltip />
        <el-table-column prop="type" label="病害类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getTypeColor(row.type)">{{ row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="level" label="风险等级" width="100">
          <template #default="{ row }">
            <el-tag
              :type="row.level === '重度' ? 'danger' : row.level === '中度' ? 'warning' : 'success'"
              effect="dark"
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
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" effect="dark">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">查看</el-button>
            <el-button
              v-if="row.status === 'unrepaired'"
              type="success"
              link
              @click="handleStartRepair(row)"
            >
              开始修复
            </el-button>
            <el-button
              v-if="row.status === 'repairing'"
              type="warning"
              link
              @click="handleCompleteRepair(row)"
            >
              完成修复
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50]"
        :total="filteredRecords.length"
        layout="total, sizes, prev, pager, next"
        class="pagination"
      />
    </el-card>

    <el-dialog
      v-model="detailDialogVisible"
      title="病害详情"
      width="800px"
    >
      <el-descriptions :column="2" border v-if="currentRecord">
        <el-descriptions-item label="隧道名称">{{ currentRecord.tunnelName }}</el-descriptions-item>
        <el-descriptions-item label="病害位置">{{ currentRecord.position }}</el-descriptions-item>
        <el-descriptions-item label="病害类型">
          <el-tag :type="getTypeColor(currentRecord.type)">{{ currentRecord.type }}</el-tag>
        </el-descriptions-item>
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
          {{ currentRecord.repairMethod || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="病害描述" :span="2">
          {{ currentRecord.description }}
        </el-descriptions-item>
      </el-descriptions>

      <el-divider />

      <div v-if="currentRecord?.status === 'unrepaired'">
        <el-form label-width="100px">
          <el-form-item label="修复方案">
            <el-select v-model="repairForm.method" placeholder="请选择修复方案" style="width: 100%">
              <el-option label="环氧树脂注浆" value="环氧树脂注浆" />
              <el-option label="表面封闭处理" value="表面封闭处理" />
              <el-option label="碳纤维加固" value="碳纤维加固" />
              <el-option label="钢板粘贴加固" value="钢板粘贴加固" />
            </el-select>
          </el-form-item>
          <el-form-item label="负责人">
            <el-input v-model="repairForm.person" placeholder="请输入负责人" />
          </el-form-item>
          <el-form-item label="备注">
            <el-input v-model="repairForm.remark" type="textarea" :rows="2" placeholder="请输入备注" />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
        <el-button
          v-if="currentRecord?.status === 'unrepaired'"
          type="primary"
          @click="handleSubmitRepair"
        >
          确认开始修复
        </el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="completeDialogVisible"
      title="完成修复"
      width="600px"
    >
      <el-form label-width="100px">
        <el-form-item label="修复时间">
          <el-date-picker
            v-model="completeForm.completeTime"
            type="datetime"
            placeholder="请选择修复完成时间"
            style="width: 100%"
            :default-time="new Date()"
          />
        </el-form-item>
        <el-form-item label="验收人员">
          <el-input v-model="completeForm.checker" placeholder="请输入验收人员" />
        </el-form-item>
        <el-form-item label="验收结果">
          <el-radio-group v-model="completeForm.result">
            <el-radio value="passed">合格</el-radio>
            <el-radio value="failed">不合格</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="验收备注">
          <el-input v-model="completeForm.remark" type="textarea" :rows="3" placeholder="请输入验收备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="completeDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitComplete">确认完成</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { DiseaseRecord } from '@/types'
import { mockDiseaseRecords } from '@/mock/data'

const filterStatus = ref<string>('')
const currentPage = ref(1)
const pageSize = ref(10)
const detailDialogVisible = ref(false)
const completeDialogVisible = ref(false)
const currentRecord = ref<DiseaseRecord | null>(null)

const records = ref<DiseaseRecord[]>([...mockDiseaseRecords])

const repairForm = ref({
  method: '',
  person: '',
  remark: ''
})

const completeForm = ref({
  completeTime: new Date(),
  checker: '',
  result: 'passed',
  remark: ''
})

const filteredRecords = computed(() => {
  if (!filterStatus.value) return records.value
  return records.value.filter(r => r.status === filterStatus.value)
})

const getTypeColor = (type: string) => {
  const map: Record<string, string> = {
    '纵向裂缝': 'danger',
    '横向裂缝': 'warning',
    '网状裂缝': 'info',
    '剥落': '',
    '渗漏水': 'primary'
  }
  return map[type] || ''
}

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

const handleView = (record: DiseaseRecord) => {
  currentRecord.value = record
  detailDialogVisible.value = true
}

const handleStartRepair = (record: DiseaseRecord) => {
  currentRecord.value = record
  repairForm.value = { method: '', person: '', remark: '' }
  detailDialogVisible.value = true
}

const handleSubmitRepair = () => {
  if (!repairForm.value.method || !repairForm.value.person) {
    ElMessage.warning('请填写修复方案和负责人')
    return
  }
  if (currentRecord.value) {
    const index = records.value.findIndex(r => r.id === currentRecord.value!.id)
    if (index > -1) {
      records.value[index].status = 'repairing'
      records.value[index].repairMethod = repairForm.value.method
      records.value = [...records.value]
    }
    ElMessage.success('已开始修复')
    detailDialogVisible.value = false
  }
}

const handleCompleteRepair = (record: DiseaseRecord) => {
  currentRecord.value = record
  completeForm.value = {
    completeTime: new Date(),
    checker: '',
    result: 'passed',
    remark: ''
  }
  completeDialogVisible.value = true
}

const handleSubmitComplete = () => {
  if (!completeForm.value.checker) {
    ElMessage.warning('请输入验收人员')
    return
  }
  if (currentRecord.value) {
    const index = records.value.findIndex(r => r.id === currentRecord.value!.id)
    if (index > -1) {
      records.value[index].status = 'repaired'
      records.value[index].repairTime = new Date().toLocaleString('zh-CN')
      records.value = [...records.value]
    }
    ElMessage.success('修复完成')
    completeDialogVisible.value = false
  }
}

const handleExportAll = () => {
  ElMessage.success('导出成功')
}
</script>

<style scoped lang="scss">
.disease-management-container {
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
}
</style>
