import { useEffect, useState } from "react";
import api from "../api/api";
import { toast } from "react-toastify";

function AdminPanel() {

    const [users, setUsers] = useState([]);

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {

            const token = localStorage.getItem("token");

            const res = await api.get("/admin/users", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setUsers(res.data);

        } catch (err) {
            console.error(err);
        }
    };

    const changeRole = async (id, role_id) => {
        try {

            const token = localStorage.getItem("token");

            await api.patch(`/admin/user/${id}`, {
                role_id
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            toast.success("Role Updated");
            loadUsers();

        } catch (err) {
            toast.error("Update Failed");
        }
    };

    return (
        <div style={{ padding: "20px" }}>

            <h2>🔐 Admin Panel</h2>

            <table border="1" cellPadding="10">

                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>

                    {users.map(user => (
                        <tr key={user.user_id}>
                            <td>{user.full_name}</td>
                            <td>{user.email}</td>
                            <td>{user.role_id}</td>
                            <td>

                                <select
                                    onChange={(e) =>
                                        changeRole(user.user_id, e.target.value)
                                    }
                                >
                                    <option value="1">Admin</option>
                                    <option value="2">User</option>
                                </select>

                            </td>
                        </tr>
                    ))}

                </tbody>

            </table>

        </div>
    );
}

export default AdminPanel;
