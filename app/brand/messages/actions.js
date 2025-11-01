'use server';

import { supabaseAdmin } from '@/lib/supabase/server';

export async function fetchConversations(userId) {
  const { data, error } = await supabaseAdmin
    .from('messages')
    .select(`
      id, content, created_at,
      sender:sender_id ( id, username, full_name, avatar_url ),
      receiver:receiver_id ( id, username, full_name, avatar_url )
    `)
    .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  const unique = {};
  for (const msg of data) {
    const other =
      msg.sender.id === userId ? msg.receiver : msg.sender;
    unique[other.id] = other;
  }
  return Object.values(unique);
}

export async function fetchMessages(userId, partnerId) {
  const { data, error } = await supabaseAdmin
    .from('messages')
    .select('*')
    .or(
      `(sender_id.eq.${userId},receiver_id.eq.${partnerId}),(sender_id.eq.${partnerId},receiver_id.eq.${userId})`
    )
    .order('created_at', { ascending: true });
  if (error) throw new Error(error.message);
  return data;
}

export async function sendMessage(senderId, receiverId, content) {
  const { data, error } = await supabaseAdmin
    .from('messages')
    .insert([{ sender_id: senderId, receiver_id: receiverId, content }])
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}
