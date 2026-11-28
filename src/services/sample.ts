import type { HealthStore, Observation } from '../types/models'
import { nowISO, shiftISO } from './format'

function observation (
  memberId: string,
  indicatorCode: string,
  indicatorName: string,
  value: number,
  observedAt: string,
  createdAt: string,
  unit = 'mmol/L',
  refLow?: number,
  refHigh?: number,
): Observation {
  return {
    id: `sample-${indicatorCode}-${observedAt}`,
    memberId,
    indicatorCode,
    indicatorName,
    value,
    unit,
    refLow,
    refHigh,
    observedAt,
    institution: '示例体检机构（虚构）',
    createdAt,
  }
}

export function buildSampleStore (): HealthStore {
  const createdAt = nowISO()
  const selfId = 'sample-self'
  const parentId = 'sample-parent'
  return {
    version: 1,
    members: [
      {
        id: selfId,
        name: '示例-小林（虚构）',
        gender: 'unspecified',
        birthDate: '1992-06-15',
        relation: 'self',
        bloodType: '未填写',
        allergies: '示例：花粉（虚构）',
        pastHistory: '示例既往病史（虚构）',
        familyHistory: '无（虚构示例）',
        medications: '示例长期用药（虚构）',
        consent: true,
        createdAt,
        updatedAt: createdAt,
      },
      {
        id: parentId,
        name: '示例-家长（虚构）',
        gender: 'unspecified',
        birthDate: '1965-03-02',
        relation: 'parent',
        bloodType: '未填写',
        allergies: '',
        pastHistory: '',
        familyHistory: '',
        medications: '',
        consent: true,
        createdAt,
        updatedAt: createdAt,
      },
    ],
    encounters: [
      {
        id: 'sample-visit',
        memberId: selfId,
        type: 'visit',
        hospital: '示例医院（虚构）',
        department: '示例科室',
        diseaseName: '示例病名（虚构）',
        doctorNote: '示例医生说明（虚构）',
        medicines: '示例药品名称（虚构）',
        startDate: shiftISO(-20),
        endDate: '',
        surgeryName: '',
        dischargeNote: '',
        notes: '这是虚构示例，不是真实记录。',
        attachments: [
          {
            id: 'sample-photo',
            name: '照片占位 1',
            kind: 'photo',
            note: '第一版只保存名称，不读取相册或相机',
          },
        ],
        createdAt,
        updatedAt: createdAt,
      },
      {
        id: 'sample-stay',
        memberId: parentId,
        type: 'inpatient',
        hospital: '示例医院（虚构）',
        department: '示例科室',
        diseaseName: '示例住院病名（虚构）',
        doctorNote: '',
        medicines: '',
        startDate: shiftISO(-40),
        endDate: shiftISO(-30),
        surgeryName: '示例手术名称（虚构）',
        dischargeNote: '示例医生交代：一个月后复查（虚构）',
        notes: '',
        attachments: [],
        createdAt,
        updatedAt: createdAt,
      },
    ],
    observations: [
      observation(selfId, 'fpg', '空腹血糖', 5.1, shiftISO(-400), createdAt, 'mmol/L', 3.9, 6.1),
      observation(selfId, 'fpg', '空腹血糖', 5.4, shiftISO(-180), createdAt, 'mmol/L', 3.9, 6.1),
      observation(selfId, 'fpg', '空腹血糖', 6.4, shiftISO(-12), createdAt, 'mmol/L', 3.9, 6.1),
      observation(selfId, 'height', '身高', 168, shiftISO(-12), createdAt, 'cm'),
    ],
    reminders: [
      {
        id: 'sample-soon',
        memberId: selfId,
        title: '示例复查（虚构）',
        dueDate: shiftISO(3),
        items: '按虚构示例记下的复查事项',
        status: 'pending',
        note: '',
        createdAt,
        updatedAt: createdAt,
      },
      {
        id: 'sample-due',
        memberId: parentId,
        title: '示例已到日期（虚构）',
        dueDate: shiftISO(-2),
        items: '虚构示例',
        status: 'pending',
        note: '',
        createdAt,
        updatedAt: createdAt,
      },
    ],
    subscribePlaceholder: {
      grantedCount: 0,
      lastRequestedAt: '',
    },
  }
}
