<template>
  <div class="image-recognition-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>图像识别中心</span>
          <div class="header-actions">
            <el-input
              v-model="searchKeyword"
              placeholder="请输入隧道名称或位置搜索"
              style="width: 300px"
              clearable
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
            <el-button type="primary" @click="handleAddRecord">
              <el-icon><Plus /></el-icon>
              新增采集记录
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="filteredRecords" style="width: 100%">
        <el-table-column prop="id" label="记录编号" width="120" />
        <el-table-column prop="tunnelName" label="隧道名称" width="120" />
        <el-table-column prop="position" label="采集位置" />
        <el-table-column label="图像预览" width="120">
          <template #default="{ row }">
            <img
              :src="row.imageUrl"
              alt="预览"
              class="table-image"
              @click="handlePreviewImageFromTable(row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="uploadTime" label="上传时间" width="180" />
        <el-table-column prop="status" label="分析状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" effect="dark">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleViewDetail(row)">
              查看详情
            </el-button>
            <el-button type="danger" link @click="handleDelete(row)">
              删除
            </el-button>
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
      v-model="addDialogVisible"
      title="新增采集记录"
      width="100%"
      fullscreen
      :close-on-click-modal="false"
      class="fullscreen-dialog"
    >
      <div class="add-record-container">
        <el-row :gutter="30">
          <el-col :span="12">
            <el-card class="form-card">
              <template #header>
                <div class="section-header">
                  <el-icon><EditPen /></el-icon>
                  <span>采集信息填写</span>
                </div>
              </template>

              <el-form
                ref="formRef"
                :model="addForm"
                :rules="addRules"
                label-width="100px"
                class="add-form"
              >
                <el-form-item label="隧道选择" prop="tunnelId">
                  <el-select v-model="addForm.tunnelId" placeholder="请选择隧道" style="width: 100%">
                    <el-option
                      v-for="tunnel in tunnels"
                      :key="tunnel.id"
                      :label="tunnel.name"
                      :value="tunnel.id"
                    />
                  </el-select>
                </el-form-item>

                <el-form-item label="采集位置" prop="position">
                  <el-input
                    v-model="addForm.position"
                    placeholder="请输入采集位置，如：K2+350左侧拱顶"
                  />
                </el-form-item>

                <el-form-item label="采集时间" prop="collectTime">
                  <el-date-picker
                    v-model="addForm.collectTime"
                    type="datetime"
                    placeholder="请选择采集时间"
                    style="width: 100%"
                    :default-time="new Date()"
                  />
                </el-form-item>

                <el-form-item label="采集人员" prop="collector">
                  <el-input v-model="addForm.collector" placeholder="请输入采集人员姓名" />
                </el-form-item>

                <el-form-item label="备注说明" prop="remark">
                  <el-input
                    v-model="addForm.remark"
                    type="textarea"
                    :rows="3"
                    placeholder="请输入备注说明"
                  />
                </el-form-item>
              </el-form>
            </el-card>
          </el-col>

          <el-col :span="12">
            <el-card class="upload-card">
              <template #header>
                <div class="section-header">
                  <el-icon><Upload /></el-icon>
                  <span>图像上传</span>
                </div>
              </template>

              <el-upload
                ref="uploadRef"
                :auto-upload="false"
                :multiple="true"
                :limit="9"
                accept=".jpg,.jpeg,.png,.bmp"
                :on-change="handleUploadChange"
                :on-exceed="handleExceed"
                list-type="picture-card"
                class="upload-area"
              >
                <div class="upload-placeholder">
                  <el-icon class="upload-icon"><Plus /></el-icon>
                  <div class="upload-text">点击或拖拽上传图片</div>
                  <div class="upload-tip">支持 JPG、PNG、BMP 格式，最多上传9张</div>
                </div>
                <template #file="{ file }">
                  <div class="uploaded-image">
                    <img :src="file.url" :alt="file.name" />
                    <span class="image-name">{{ file.name }}</span>
                  </div>
                </template>
              </el-upload>

              <el-divider />

              <div class="quick-actions">
                <div class="action-title">快捷操作</div>
                <el-row :gutter="10">
                  <el-col :span="12">
                    <el-button type="primary" plain class="action-btn" @click="handleCameraCapture">
                      <el-icon><Camera /></el-icon>
                      <span>相机采集</span>
                    </el-button>
                  </el-col>
                  <el-col :span="12">
                    <el-button type="success" plain class="action-btn" @click="handleVideoCapture">
                      <el-icon><VideoCamera /></el-icon>
                      <span>视频截图</span>
                    </el-button>
                  </el-col>
                </el-row>
              </div>

              <el-divider />

              <div class="preview-area" v-if="uploadedFiles.length > 0">
                <div class="preview-title">已选择图片 ({{ uploadedFiles.length }}/9)</div>
                <div class="preview-list">
                  <div
                    v-for="(file, index) in uploadedFiles"
                    :key="index"
                    class="preview-item"
                  >
                    <img :src="file.url" :alt="file.name" class="preview-image" />
                    <div class="preview-overlay">
                      <el-icon class="preview-icon" @click="handlePreviewImage(file)"><View /></el-icon>
                      <el-icon class="preview-icon" @click="handleRemoveImage(index)"><Delete /></el-icon>
                    </div>
                    <span class="preview-name">{{ file.name }}</span>
                  </div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button size="large" @click="addDialogVisible = false">取消</el-button>
          <el-button type="primary" size="large" :loading="submitting" @click="handleSubmit">
            提交并开始分析
          </el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog
      v-model="previewImageVisible"
      title="图片预览"
      width="80%"
      :close-on-click-modal="true"
      center
    >
      <div class="image-preview-container">
        <img :src="previewImageUrl" alt="图片预览" class="preview-full-image" />
      </div>
    </el-dialog>

    <el-dialog
      v-model="detailDialogVisible"
      title="图像识别详情"
      width="900px"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-card shadow="hover">
            <template #header>
              <span>原始图像</span>
            </template>
            <el-image
              :src="currentRecord?.imageUrl"
              :preview-src-list="[currentRecord?.imageUrl || '']"
              fit="contain"
              class="detail-image"
            />
          </el-card>
        </el-col>
        <el-col :span="12" v-if="currentRecord?.aiResult">
          <el-card shadow="hover">
            <template #header>
              <span>AI分析结果</span>
            </template>
            <div class="ai-result-container">
              <el-descriptions :column="1" border size="small">
                <el-descriptions-item label="病害类型">
                  {{ currentRecord.aiResult.diseaseType }}
                </el-descriptions-item>
                <el-descriptions-item label="置信度">
                  <el-progress
                    :percentage="currentRecord.aiResult.confidence"
                    :color="'#67C23A'"
                  />
                </el-descriptions-item>
                <el-descriptions-item label="检测位置">
                  {{ currentRecord.aiResult.position }}
                </el-descriptions-item>
                <el-descriptions-item label="裂缝尺寸">
                  <div>宽度: {{ currentRecord.aiResult.width }}mm</div>
                  <div>长度: {{ currentRecord.aiResult.length }}cm</div>
                  <div>面积: {{ currentRecord.aiResult.area }}cm²</div>
                </el-descriptions-item>
                <el-descriptions-item label="风险等级">
                  <el-tag :type="currentRecord.aiResult.level === '重度' ? 'danger' : currentRecord.aiResult.level === '中度' ? 'warning' : 'success'" effect="dark">
                    {{ currentRecord.aiResult.level }}
                  </el-tag>
                </el-descriptions-item>
                <el-descriptions-item label="处理建议">
                  <span class="suggestion-text">{{ currentRecord.aiResult.suggestion }}</span>
                </el-descriptions-item>
              </el-descriptions>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { FormInstance, FormRules, UploadFile, UploadFiles } from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { ImageRecord, Tunnel } from '@/types'
import { mockImageRecords, mockTunnels } from '@/mock/data'

const searchKeyword = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const addDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const submitting = ref(false)
const previewImageVisible = ref(false)
const previewImageUrl = ref('')

const records = ref<ImageRecord[]>([...mockImageRecords])
const tunnels = ref<Tunnel[]>(mockTunnels)
const currentRecord = ref<ImageRecord | null>(null)
const uploadedFiles = ref<UploadFile[]>([])

const formRef = ref<FormInstance>()
const uploadRef = ref()

const addForm = ref({
  tunnelId: '',
  position: '',
  collectTime: new Date(),
  collector: '',
  remark: ''
})

const addRules: FormRules = {
  tunnelId: [{ required: true, message: '请选择隧道', trigger: 'change' }],
  position: [{ required: true, message: '请输入采集位置', trigger: 'blur' }],
  collector: [{ required: true, message: '请输入采集人员', trigger: 'blur' }]
}

const filteredRecords = computed(() => {
  if (!searchKeyword.value) return records.value
  const keyword = searchKeyword.value.toLowerCase()
  return records.value.filter(
    r => r.tunnelName.toLowerCase().includes(keyword) ||
         r.position.toLowerCase().includes(keyword)
  )
})

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    pending: 'info',
    analyzing: 'warning',
    completed: 'success'
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    pending: '待分析',
    analyzing: '分析中',
    completed: '已完成'
  }
  return map[status] || '未知'
}

const handleAddRecord = () => {
  addForm.value = {
    tunnelId: '',
    position: '',
    collectTime: new Date(),
    collector: '',
    remark: ''
  }
  uploadedFiles.value = []
  addDialogVisible.value = true
}

const handleUploadChange = (file: UploadFile, files: UploadFiles) => {
  uploadedFiles.value = files
}

const handleExceed = () => {
  ElMessage.warning('最多只能上传9张图片')
}

const handleRemoveImage = (index: number) => {
  uploadedFiles.value.splice(index, 1)
}

const handlePreviewImage = (file: UploadFile) => {
  ElMessage.info(`预览图片: ${file.name}`)
}

const handlePreviewImageFromTable = (record: ImageRecord) => {
  previewImageUrl.value = record.imageUrl
  previewImageVisible.value = true
}

const handleCameraCapture = () => {
  ElMessage.info('相机采集功能')
}

const handleVideoCapture = () => {
  ElMessage.info('视频截图功能')
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      if (uploadedFiles.value.length === 0) {
        ElMessage.warning('请至少上传一张图片')
        return
      }
      
      submitting.value = true
      
      setTimeout(() => {
        const tunnel = tunnels.value.find(t => t.id === addForm.value.tunnelId)
        const newRecord: ImageRecord = {
          id: (records.value.length + 1).toString(),
          tunnelId: addForm.value.tunnelId,
          tunnelName: tunnel?.name || '',
          position: addForm.value.position,
          imageUrl: uploadedFiles.value[0]?.url || 'https://picsum.photos/400/300?random=' + (records.value.length + 20),
          uploadTime: new Date().toLocaleString('zh-CN'),
          status: 'analyzing'
        }
        
        records.value.unshift(newRecord)
        ElMessage.success('提交成功，AI分析已开始')
        addDialogVisible.value = false
        submitting.value = false
      }, 2000)
    }
  })
}

const handleViewDetail = (record: ImageRecord) => {
  currentRecord.value = record
  detailDialogVisible.value = true
}

const handleDelete = (record: ImageRecord) => {
  ElMessageBox.confirm(
    '确定要删除该采集记录吗？此操作不可恢复。',
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = records.value.findIndex(r => r.id === record.id)
    if (index > -1) {
      records.value.splice(index, 1)
      ElMessage.success('删除成功')
    }
  }).catch(() => {
    // 取消删除
  })
}
</script>

<style scoped lang="scss">
.image-recognition-container {
  width: 100%;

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

  .table-image {
    width: 60px;
    height: 60px;
    border-radius: 4px;
    cursor: pointer;
    object-fit: cover;
    transition: transform 0.2s;

    &:hover {
      transform: scale(1.1);
    }
  }

  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}

.image-preview-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;

  .preview-full-image {
    max-width: 100%;
    max-height: 600px;
    border-radius: 8px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  }
}

.fullscreen-dialog {
  :deep(.el-dialog) {
    margin: 0;
    width: 100%;
    height: 100%;
    border-radius: 0;

    .el-dialog__header {
      padding: 16px 24px;
      border-bottom: 1px solid #dcdfe6;
      margin-right: 0;
    }

    .el-dialog__body {
      padding: 24px;
      height: calc(100% - 130px);
      overflow-y: auto;
    }

    .el-dialog__footer {
      padding: 16px 24px;
      border-top: 1px solid #dcdfe6;
    }
  }
}

.add-record-container {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;

  .section-header {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
    font-size: 16px;

    .el-icon {
      color: #409eff;
    }
  }

  .form-card {
    height: 100%;
  }

  .add-form {
    padding: 20px 0;
  }

  .upload-card {
    height: 100%;

    .upload-area {
      :deep(.el-upload) {
        width: 100%;
      }

      :deep(.el-upload--picture-card) {
        width: 100%;
        height: 200px;
        border: 2px dashed #dcdfe6;
        border-radius: 8px;
        background: #fafafa;
        transition: all 0.3s;

        &:hover {
          border-color: #409eff;
          background: #ecf5ff;
        }
      }

      .upload-placeholder {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100%;
        color: #909399;

        .upload-icon {
          font-size: 48px;
          margin-bottom: 12px;
        }

        .upload-text {
          font-size: 16px;
          margin-bottom: 8px;
        }

        .upload-tip {
          font-size: 12px;
          color: #c0c4cc;
        }
      }
    }

    .quick-actions {
      .action-title {
        font-size: 14px;
        font-weight: 600;
        color: #606266;
        margin-bottom: 12px;
      }

      .action-btn {
        width: 100%;
        height: 50px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;

        .el-icon {
          font-size: 24px;
        }
      }
    }

    .preview-area {
      .preview-title {
        font-size: 14px;
        font-weight: 600;
        color: #606266;
        margin-bottom: 12px;
      }

      .preview-list {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
      }

      .preview-item {
        position: relative;
        width: 100px;
        height: 100px;
        border-radius: 8px;
        overflow: hidden;
        border: 1px solid #dcdfe6;

        .preview-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .preview-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          opacity: 0;
          transition: opacity 0.3s;

          .preview-icon {
            font-size: 20px;
            color: #fff;
            cursor: pointer;

            &:hover {
              color: #409eff;
            }
          }
        }

        &:hover .preview-overlay {
          opacity: 1;
        }

        .preview-name {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          padding: 4px 8px;
          background: rgba(0, 0, 0, 0.6);
          color: #fff;
          font-size: 12px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.detail-image {
  width: 100%;
  height: 300px;
}

.ai-result-container {
  .suggestion-text {
    line-height: 1.6;
    color: #606266;
  }
}
</style>
