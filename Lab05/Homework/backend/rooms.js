export const roomIds = ['community-appeal', 'hen-ho-nhung-khong-yeu']
export const channelForRoom = (id) => 'private-room-' + id
export const allowedChannels = new Set(roomIds.map(channelForRoom))
