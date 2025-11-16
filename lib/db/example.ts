/**
 * Drizzle ORM 使用示例
 * 
 * 这个文件展示了如何在项目中使用 Drizzle ORM
 * 实际使用时可以删除此文件
 */

import { db } from "./drizzle";
// import { users } from "./schema"; // 取消注释以使用 schema
// import { eq, and, or, like, gt, lt } from "drizzle-orm";

/**
 * 示例：查询所有记录
 */
export async function getAllUsers() {
  // const result = await db.select().from(users);
  // return result;
}

/**
 * 示例：根据 ID 查询单条记录
 */
export async function getUserById(id: number) {
  // const result = await db.select().from(users).where(eq(users.id, id));
  // return result[0];
}

/**
 * 示例：插入记录
 */
export async function createUser(data: { name: string; email: string }) {
  // const result = await db.insert(users).values(data).returning();
  // return result[0];
}

/**
 * 示例：更新记录
 */
export async function updateUser(id: number, data: { name?: string; email?: string }) {
  // const result = await db
  //   .update(users)
  //   .set(data)
  //   .where(eq(users.id, id))
  //   .returning();
  // return result[0];
}

/**
 * 示例：删除记录
 */
export async function deleteUser(id: number) {
  // await db.delete(users).where(eq(users.id, id));
}

/**
 * 示例：复杂查询 - 多条件
 */
export async function searchUsers(searchTerm: string) {
  // const result = await db
  //   .select()
  //   .from(users)
  //   .where(
  //     or(
  //       like(users.name, `%${searchTerm}%`),
  //       like(users.email, `%${searchTerm}%`)
  //     )
  //   );
  // return result;
}

/**
 * 示例：分页查询
 */
export async function getUsersPaginated(page: number = 1, pageSize: number = 10) {
  // const offset = (page - 1) * pageSize;
  // const result = await db
  //   .select()
  //   .from(users)
  //   .limit(pageSize)
  //   .offset(offset);
  // return result;
}

/**
 * 示例：事务处理
 */
export async function createUserWithTransaction(data: { name: string; email: string }) {
  // return await db.transaction(async (tx) => {
  //   const user = await tx.insert(users).values(data).returning();
  //   // 可以在这里执行更多操作
  //   return user[0];
  // });
}

// 在 Next.js API Route 中使用示例：
// 
// // app/api/users/route.ts
// import { NextResponse } from "next/server";
// import { getAllUsers, createUser } from "@/lib/db/example";
// 
// export async function GET() {
//   try {
//     const users = await getAllUsers();
//     return NextResponse.json(users);
//   } catch (error) {
//     return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
//   }
// }
// 
// export async function POST(request: Request) {
//   try {
//     const data = await request.json();
//     const user = await createUser(data);
//     return NextResponse.json(user);
//   } catch (error) {
//     return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
//   }
// }

// 在 Server Component 中使用示例：
//
// // app/users/page.tsx
// import { getAllUsers } from "@/lib/db/example";
//
// export default async function UsersPage() {
//   const users = await getAllUsers();
//
//   return (
//     <div>
//       <h1>Users</h1>
//       <ul>
//         {users.map((user) => (
//           <li key={user.id}>
//             {user.name} - {user.email}
//           </li>
//         ))}
//       </ul>
//     </div>
//   );
// }

