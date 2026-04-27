import type { Tunnel, DiseaseWarning, DiseaseRecord, ImageRecord, AIAnalysisResult } from '@/types'

export const mockTunnels: Tunnel[] = [
  {
    id: '1',
    name: '青山隧道',
    location: '北京市朝阳区',
    length: 2500,
    status: 'warning',
    healthScore: 82,
    lastInspectTime: '2024-04-25 14:30:00'
  },
  {
    id: '2',
    name: '秀水隧道',
    location: '上海市浦东新区',
    length: 1800,
    status: 'good',
    healthScore: 95,
    lastInspectTime: '2024-04-24 10:15:00'
  },
  {
    id: '3',
    name: '长风隧道',
    location: '广州市天河区',
    length: 3200,
    status: 'danger',
    healthScore: 65,
    lastInspectTime: '2024-04-26 09:45:00'
  },
  {
    id: '4',
    name: '明月隧道',
    location: '深圳市南山区',
    length: 1500,
    status: 'good',
    healthScore: 92,
    lastInspectTime: '2024-04-23 16:20:00'
  }
]

export const mockDiseaseWarnings: DiseaseWarning[] = [
  {
    id: '1',
    tunnelId: '3',
    tunnelName: '长风隧道',
    position: 'K2+350左侧拱顶',
    type: '纵向裂缝',
    level: 'high',
    description: '发现长约1.2米的纵向裂缝，宽度约2mm，存在渗漏水痕迹',
    detectTime: '2024-04-26 09:30:00',
    status: 'pending'
  },
  {
    id: '2',
    tunnelId: '1',
    tunnelName: '青山隧道',
    position: 'K1+180右侧边墙',
    type: '横向裂缝',
    level: 'medium',
    description: '发现长约0.8米的横向裂缝，宽度约1mm',
    detectTime: '2024-04-25 14:20:00',
    status: 'processing'
  },
  {
    id: '3',
    tunnelId: '2',
    tunnelName: '秀水隧道',
    position: 'K0+850拱顶',
    type: '网状裂缝',
    level: 'low',
    description: '发现多处网状裂缝，分布范围约0.5平方米',
    detectTime: '2024-04-24 10:10:00',
    status: 'resolved'
  },
  {
    id: '4',
    tunnelId: '3',
    tunnelName: '长风隧道',
    position: 'K2+900左侧边墙',
    type: '纵向裂缝',
    level: 'high',
    description: '发现长约2.5米的纵向裂缝，宽度约3mm，伴有钢筋锈蚀',
    detectTime: '2024-04-26 09:40:00',
    status: 'pending'
  },
  {
    id: '5',
    tunnelId: '1',
    tunnelName: '青山隧道',
    position: 'K1+650拱顶',
    type: '渗漏水',
    level: 'medium',
    description: '发现拱顶位置有渗漏水现象，水迹面积约0.3平方米',
    detectTime: '2024-04-25 15:00:00',
    status: 'processing'
  }
]

export const mockDiseaseRecords: DiseaseRecord[] = [
  {
    id: '1',
    tunnelId: '1',
    tunnelName: '青山隧道',
    position: 'K1+200拱顶',
    type: '纵向裂缝',
    level: '中度',
    description: '长1.5m，宽2mm的纵向裂缝',
    detectTime: '2024-03-15 10:30:00',
    repairTime: '2024-03-20 14:00:00',
    repairMethod: '环氧树脂注浆',
    status: 'repaired'
  },
  {
    id: '2',
    tunnelId: '2',
    tunnelName: '秀水隧道',
    position: 'K0+900右侧边墙',
    type: '横向裂缝',
    level: '轻度',
    description: '长0.8m，宽1mm的横向裂缝',
    detectTime: '2024-04-10 09:15:00',
    status: 'unrepaired'
  },
  {
    id: '3',
    tunnelId: '3',
    tunnelName: '长风隧道',
    position: 'K2+100左侧拱顶',
    type: '网状裂缝',
    level: '重度',
    description: '大面积网状裂缝，分布范围约2平方米',
    detectTime: '2024-04-01 11:45:00',
    repairTime: '2024-04-05 09:30:00',
    repairMethod: '碳纤维加固',
    status: 'repaired'
  },
  {
    id: '4',
    tunnelId: '4',
    tunnelName: '明月隧道',
    position: 'K0+500拱顶',
    type: '渗漏水',
    level: '中度',
    description: '拱顶渗漏水，水迹持续扩大',
    detectTime: '2024-04-15 16:20:00',
    status: 'repairing'
  },
  {
    id: '5',
    tunnelId: '1',
    tunnelName: '青山隧道',
    position: 'K1+800左侧边墙',
    type: '剥落',
    level: '轻度',
    description: '混凝土表层剥落，面积约0.2平方米',
    detectTime: '2024-04-20 10:00:00',
    status: 'unrepaired'
  }
]

export const mockImageRecords: ImageRecord[] = [
  {
    id: '1',
    tunnelId: '1',
    tunnelName: '青山隧道',
    position: 'K1+200拱顶',
    imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=tunnel%20crack%20detection%20image%20with%20concrete%20wall%20showing%20visible%20cracks&image_size=square_hd',
    uploadTime: '2024-04-25 14:30:00',
    status: 'completed',
    aiResult: {
      diseaseType: '纵向裂缝',
      confidence: 96.5,
      position: '图像中央区域',
      width: 2,
      length: 120,
      area: 240,
      level: '中度',
      suggestion: '建议采用环氧树脂注浆加固，定期监测'
    }
  },
  {
    id: '2',
    tunnelId: '2',
    tunnelName: '秀水隧道',
    position: 'K0+900右侧边墙',
    imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=tunnel%20concrete%20wall%20inspection%20image%20showing%20minor%20cracks&image_size=square_hd',
    uploadTime: '2024-04-24 10:15:00',
    status: 'analyzing'
  },
  {
    id: '3',
    tunnelId: '3',
    tunnelName: '长风隧道',
    position: 'K2+100左侧拱顶',
    imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=tunnel%20damage%20inspection%20image%20showing%20severe%20concrete%20cracks%20and%20water%20leakage&image_size=square_hd',
    uploadTime: '2024-04-23 16:45:00',
    status: 'completed',
    aiResult: {
      diseaseType: '网状裂缝',
      confidence: 92.3,
      position: '图像左上区域',
      width: 1.5,
      length: 80,
      area: 120,
      level: '轻度',
      suggestion: '建议采用表面封闭处理，持续观察'
    }
  }
]

export const mockStatistics = {
  totalTunnels: 4,
  warningTunnels: 1,
  dangerTunnels: 1,
  pendingWarnings: 2,
  diseaseTypes: [
    { name: '纵向裂缝', value: 35 },
    { name: '横向裂缝', value: 28 },
    { name: '网状裂缝', value: 15 },
    { name: '剥落', value: 12 },
    { name: '渗漏水', value: 10 }
  ],
  monthlyTrend: [
    { month: '1月', count: 12, repair: 10 },
    { month: '2月', count: 15, repair: 12 },
    { month: '3月', count: 18, repair: 15 },
    { month: '4月', count: 22, repair: 18 },
    { month: '5月', count: 20, repair: 20 },
    { month: '6月', count: 25, repair: 22 }
  ],
  tunnelHealth: [82, 95, 65, 92],
  tunnelNames: ['青山隧道', '秀水隧道', '长风隧道', '明月隧道']
}
