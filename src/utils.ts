import { BigInt, Bytes } from "@graphprotocol/graph-ts"
import { ProtocolStats, User } from "../generated/schema"

export function getOrCreateProtocolStats(): ProtocolStats {
  let id = Bytes.fromUTF8("1")
  let stats = ProtocolStats.load(id)
  if (!stats) {
    stats = new ProtocolStats(id)
    stats.totalStaked = BigInt.fromI32(0)
    stats.currentRewardRate = BigInt.fromI32(0)
    stats.totalUsers = BigInt.fromI32(0)
    stats.totalRewardsClaimed = BigInt.fromI32(0)
    stats.lastUpdated = BigInt.fromI32(0)
  }
  return stats
}

export function getOrCreateUser(userAddress: Bytes): User {
  let user = User.load(userAddress)
  if (!user) {
    user = new User(userAddress)
    user.totalStaked = BigInt.fromI32(0)
    user.totalRewardsClaimed = BigInt.fromI32(0)
    user.currentStake = BigInt.fromI32(0)
    user.lastStakeTimestamp = BigInt.fromI32(0)
    user.pendingRewards = BigInt.fromI32(0)
    user.lastClaimedTimestamp = BigInt.fromI32(0)
  }
  return user
}