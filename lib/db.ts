import { get, set } from 'idb-keyval';

export type DetectedItem = {
  name: string;
  confidence: number;
};

export type InventoryList = {
  id: string;
  name: string;
  createdAt: number;
  items: DetectedItem[];
  ownerEmail?: string;
};

export async function saveList(list: InventoryList) {
  const currentUser = localStorage.getItem("sightguard_current_user");
  if (currentUser) {
    list.ownerEmail = currentUser;
  }
  const existingLists = (await get<InventoryList[]>('sightguard_lists')) || [];
  existingLists.push(list);
  await set('sightguard_lists', existingLists);
  return list.id;
}

export async function getLists(): Promise<InventoryList[]> {
  const allLists = (await get<InventoryList[]>('sightguard_lists')) || [];
  const currentUser = localStorage.getItem("sightguard_current_user");
  
  let needsSave = false;
  
  // Migrate legacy lists to belong to the first created account
  allLists.forEach(l => {
    if (!l.ownerEmail) {
      const users = JSON.parse(localStorage.getItem("sightguard_users") || "[]");
      if (users.length > 0) {
        l.ownerEmail = users[0].email;
      } else if (currentUser) {
        l.ownerEmail = currentUser;
      }
      needsSave = true;
    }
  });

  if (needsSave) {
    await set('sightguard_lists', allLists);
  }

  if (currentUser) {
    return allLists.filter(l => l.ownerEmail === currentUser);
  }
  
  return allLists;
}

export async function getListById(id: string): Promise<InventoryList | undefined> {
  const lists = await getLists();
  return lists.find(l => l.id === id);
}

export async function updateList(id: string, updatedList: InventoryList) {
  let allLists = (await get<InventoryList[]>('sightguard_lists')) || [];
  allLists = allLists.map(l => l.id === id ? updatedList : l);
  await set('sightguard_lists', allLists);
}

export async function deleteList(id: string) {
  let allLists = (await get<InventoryList[]>('sightguard_lists')) || [];
  allLists = allLists.filter(l => l.id !== id);
  await set('sightguard_lists', allLists);
}

export async function mergeLists(sourceId: string, targetId: string) {
  let allLists = (await get<InventoryList[]>('sightguard_lists')) || [];
  
  const sourceList = allLists.find(l => l.id === sourceId);
  const targetList = allLists.find(l => l.id === targetId);

  if (!sourceList || !targetList) return;

  // Append items from source to target
  targetList.items = [...targetList.items, ...sourceList.items];
  
  // Remove source list
  allLists = allLists.filter(l => l.id !== sourceId);
  
  await set('sightguard_lists', allLists);
}
