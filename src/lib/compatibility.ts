/**
 * Fit checks and the power estimate for the PC builder. The estimate adds a
 * base allowance for the board, memory, drives and fans, and the power supply
 * check keeps some spare capacity on top.
 */

import type { BuilderPart, SlotId } from '../data/builderParts'

export type Build = Partial<Record<SlotId, BuilderPart>>

export interface Issue {
  slots: SlotId[]
  message: string
}

const BASE_WATTS = 75
const HEADROOM_WATTS = 100

export function estimatedWatts(build: Build): number {
  const cpu = build.cpu?.specs.drawWatts ?? 0
  const gpu = build.gpu?.specs.drawWatts ?? 0
  return cpu || gpu ? cpu + gpu + BASE_WATTS : 0
}

export function checkBuild(build: Build): Issue[] {
  const cpu = build.cpu?.specs
  const board = build.motherboard?.specs
  const cooler = build.cooler?.specs
  const memory = build.memory?.specs
  const gpu = build.gpu?.specs
  const psu = build.psu?.specs
  const box = build.case?.specs
  const issues: Issue[] = []

  if (cpu?.socket && board?.socket && cpu.socket !== board.socket) {
    issues.push({
      slots: ['cpu', 'motherboard'],
      message: `The processor is ${cpu.socket} but the motherboard is ${board.socket}.`,
    })
  }

  const socket = cpu?.socket ?? board?.socket
  if (socket && cooler?.sockets && !cooler.sockets.includes(socket)) {
    issues.push({
      slots: ['cooler', cpu ? 'cpu' : 'motherboard'],
      message: `The cooler does not mount on ${socket}.`,
    })
  }

  if (board?.memoryType && memory?.memoryType && board.memoryType !== memory.memoryType) {
    issues.push({
      slots: ['motherboard', 'memory'],
      message: `The motherboard takes ${board.memoryType}, not ${memory.memoryType}.`,
    })
  }

  if (board?.formFactor && box?.fits && !box.fits.includes(board.formFactor)) {
    issues.push({
      slots: ['motherboard', 'case'],
      message: `An ${board.formFactor} motherboard does not fit this case.`,
    })
  }

  if (gpu?.gpuLengthMm && box?.maxGpuLengthMm && gpu.gpuLengthMm > box.maxGpuLengthMm) {
    issues.push({
      slots: ['gpu', 'case'],
      message: `The graphics card is too long for this case (max ${box.maxGpuLengthMm} mm).`,
    })
  }

  if (
    cooler?.coolerHeightMm &&
    box?.maxCoolerHeightMm &&
    cooler.coolerHeightMm > box.maxCoolerHeightMm
  ) {
    issues.push({
      slots: ['cooler', 'case'],
      message: `The cooler is too tall for this case (max ${box.maxCoolerHeightMm} mm).`,
    })
  }

  if (cooler?.radiatorMm && box?.maxRadiatorMm && cooler.radiatorMm > box.maxRadiatorMm) {
    issues.push({
      slots: ['cooler', 'case'],
      message: `The radiator is too large for this case (max ${box.maxRadiatorMm} mm).`,
    })
  }

  const watts = estimatedWatts(build)
  const needed = watts + HEADROOM_WATTS
  if (psu?.supplyWatts && watts > 0 && psu.supplyWatts < needed) {
    issues.push({
      slots: ['psu', build.gpu ? 'gpu' : 'cpu'],
      message: `This build wants at least a ${needed} W power supply.`,
    })
  }

  return issues
}
