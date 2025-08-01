import axios from 'axios';

export async function simple(prompt: string): Promise<string> {
  // const result = await axios.post('https://coreyborad.myds.me:40080/gemini/chat',{"content": prompt})
  const result = await axios.post('http://192.168.50.10:50080/gemini/chat',{"content": prompt})
  return result.data.response ?? "No content available";
}
