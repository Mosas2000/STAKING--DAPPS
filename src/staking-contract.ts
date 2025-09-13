import { BigInt, Bytes } from "@graphprotocol/graph-ts"
import {
  EmergencyWithdrawn as EmergencyWithdrawnEvent,
  OwnershipTransferred as OwnershipTransferredEvent,
  Paused as PausedEvent,
  RewardRateUpdated as RewardRateUpdatedEvent,
  RewardsClaimed as RewardsClaimedEvent,
  Staked as StakedEvent,
  StakingInitialized as StakingInitializedEvent,
  StakingPaused as StakingPausedEvent,
  StakingUnpaused as StakingUnpausedEvent,
  TokenRecovered as TokenRecoveredEvent,
  Unpaused as UnpausedEvent,
  Withdrawn as WithdrawnEvent
} from "../generated/StakingContract/StakingContract"
import {
  EmergencyWithdrawn,
  OwnershipTransferred,
  Paused,
  ProtocolStats,
  RewardRateUpdated,
  RewardsClaimed,
  Staked,
  StakingInitialized,
  StakingPaused,
  StakingUnpaused,
  TokenRecovered,
  Unpaused,
  User,
  Withdrawn
} from "../generated/schema"
import { getOrCreateProtocolStats, getOrCreateUser } from "./utils"


export function handleEmergencyWithdrawn(event: EmergencyWithdrawnEvent): void {
  let entity = new EmergencyWithdrawn(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  entity.user = event.params.user
  entity.amount = event.params.amount
  entity.penalty = event.params.penalty
  entity.timestamp = event.params.timestamp
  entity.newTotalStaked = event.params.newTotalStaked

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()

  // Update User entity
  let user = getOrCreateUser(event.params.user)
  user.currentStake = user.currentStake.minus(event.params.amount)
  user.pendingRewards = BigInt.fromI32(0)
  user.save()

  // Update ProtocolStats
  let stats = getOrCreateProtocolStats()
  stats.totalStaked = event.params.newTotalStaked
  stats.lastUpdated = event.params.timestamp
  stats.save()
}

export function handleOwnershipTransferred(
  event: OwnershipTransferredEvent
): void {
  let entity = new OwnershipTransferred(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  entity.previousOwner = event.params.previousOwner
  entity.newOwner = event.params.newOwner

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}

export function handlePaused(event: PausedEvent): void {
  let entity = new Paused(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  entity.account = event.params.account

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}

export function handleRewardRateUpdated(event: RewardRateUpdatedEvent): void {
  let entity = new RewardRateUpdated(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  entity.oldRate = event.params.oldRate
  entity.newRate = event.params.newRate
  entity.timestamp = event.params.timestamp
  entity.totalStaked = event.params.totalStaked

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()

  // Update ProtocolStats
  let stats = getOrCreateProtocolStats()
  stats.currentRewardRate = event.params.newRate
  stats.totalStaked = event.params.totalStaked
  stats.lastUpdated = event.params.timestamp
  stats.save()
}

export function handleRewardsClaimed(event: RewardsClaimedEvent): void {
  let entity = new RewardsClaimed(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  entity.user = event.params.user
  entity.amount = event.params.amount
  entity.timestamp = event.params.timestamp
  entity.newPendingRewards = event.params.newPendingRewards
  entity.totalStaked = event.params.totalStaked

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()

  // Update User entity
  let user = getOrCreateUser(event.params.user)
  user.totalRewardsClaimed = user.totalRewardsClaimed.plus(event.params.amount)
  user.pendingRewards = event.params.newPendingRewards
  user.lastClaimedTimestamp = event.params.timestamp
  user.save()

  // Update ProtocolStats
  let stats = getOrCreateProtocolStats()
  stats.totalStaked = event.params.totalStaked
  stats.totalRewardsClaimed = stats.totalRewardsClaimed.plus(event.params.amount)
  stats.lastUpdated = event.params.timestamp
  stats.save()
}

export function handleStaked(event: StakedEvent): void {
  let entity = new Staked(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  entity.user = event.params.user
  entity.amount = event.params.amount
  entity.timestamp = event.params.timestamp
  entity.newTotalStaked = event.params.newTotalStaked
  entity.currentRewardRate = event.params.currentRewardRate

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()

  // Update User entity
  let user = getOrCreateUser(event.params.user)
  let isNewUser = user.totalStaked.equals(BigInt.fromI32(0))
  user.currentStake = user.currentStake.plus(event.params.amount)
  user.totalStaked = user.totalStaked.plus(event.params.amount)
  user.lastStakeTimestamp = event.params.timestamp
  user.save()

  // Update ProtocolStats
  let stats = getOrCreateProtocolStats()
  stats.totalStaked = event.params.newTotalStaked
  stats.currentRewardRate = event.params.currentRewardRate
  stats.lastUpdated = event.params.timestamp
  if (isNewUser) {
    stats.totalUsers = stats.totalUsers.plus(BigInt.fromI32(1))
  }
  stats.save()
}

export function handleStakingInitialized(event: StakingInitializedEvent): void {
  let entity = new StakingInitialized(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  entity.stakingToken = event.params.stakingToken
  entity.initialRewardRate = event.params.initialRewardRate
  entity.timestamp = event.params.timestamp

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()

  // Update ProtocolStats
  let stats = getOrCreateProtocolStats()
  stats.currentRewardRate = event.params.initialRewardRate
  stats.lastUpdated = event.params.timestamp
  stats.save()
}

export function handleStakingPaused(event: StakingPausedEvent): void {
  let entity = new StakingPaused(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  entity.timestamp = event.params.timestamp

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}

export function handleStakingUnpaused(event: StakingUnpausedEvent): void {
  let entity = new StakingUnpaused(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  entity.timestamp = event.params.timestamp

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}

export function handleTokenRecovered(event: TokenRecoveredEvent): void {
  let entity = new TokenRecovered(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  entity.token = event.params.token
  entity.amount = event.params.amount
  entity.timestamp = event.params.timestamp

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}

export function handleUnpaused(event: UnpausedEvent): void {
  let entity = new Unpaused(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  entity.account = event.params.account

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()
}

export function handleWithdrawn(event: WithdrawnEvent): void {
  let entity = new Withdrawn(
    event.transaction.hash.concatI32(event.logIndex.toI32())
  )
  entity.user = event.params.user
  entity.amount = event.params.amount
  entity.timestamp = event.params.timestamp
  entity.newTotalStaked = event.params.newTotalStaked
  entity.currentRewardRate = event.params.currentRewardRate
  entity.rewardsAccrued = event.params.rewardsAccrued

  entity.blockNumber = event.block.number
  entity.blockTimestamp = event.block.timestamp
  entity.transactionHash = event.transaction.hash

  entity.save()

  // Update User entity
  let user = getOrCreateUser(event.params.user)
  user.currentStake = user.currentStake.minus(event.params.amount)
  user.save()

  // Update ProtocolStats
  let stats = getOrCreateProtocolStats()
  stats.totalStaked = event.params.newTotalStaked
  stats.currentRewardRate = event.params.currentRewardRate
  stats.lastUpdated = event.params.timestamp
  stats.save()
}
