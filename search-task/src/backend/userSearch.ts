import type { User, UserSearchResponse } from "../types/user";

const API_URL = "https://dummyjson.com/users";

// search user
export async function searchUsers(
  query: string,
  signal?: AbortSignal
): Promise<UserSearchResponse> {
  const response = await fetch(
    `${API_URL}/search?q=${encodeURIComponent(query)}`,
    { signal }
  );

  if (!response.ok) {
    throw new Error("Failed to search users");
  }

  return response.json() as Promise<UserSearchResponse>;
}

// fetches complete user information using the user ID
export async function getUserById(
  id: number,
  signal?: AbortSignal
): Promise<User> {
  const response = await fetch(`${API_URL}/${id}`, { signal });

  if (!response.ok) {
    throw new Error("Failed to fetch user details");
  }

  return response.json() as Promise<User>;
}









// import type { User, UserSearchResponse } from "../types/user";

// const API_URL = "https://dummyjson.com/users";

// export async function searchUsers(query: string, signal?: AbortSignal): Promise<UserSearchResponse> {
//     const params = new URLSearchParams({ q: query });

//     const response = await fetch(`${API_URL}/search?${params.toString()}`, { signal });

//     if (!response.ok) {
//         throw new Error("Failed to search users");
//     }

//     return response.json() as Promise<UserSearchResponse>;
// }

// export async function getUserById(id: number, signal?: AbortSignal): Promise<User> {
//     const params = new URLSearchParams({
//         key: "id",
//         value: String(id)
//     });

//     const response = await fetch(`${API_URL}/filter?${params.toString()}`, { signal });

//     if (!response.ok) {
//         throw new Error("Failed to fetch user details");
//     }

//     const data = (await response.json()) as UserSearchResponse;
//     const user = data.users.find((item) => item.id === id);

//     if (!user) {
//         throw new Error("User not found");
//     }

//     return user;
// }
