
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "../components/style/AddEmployee.css";

function AddEmployee({ onEmployeeAdded, onClose }) {
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [registeredUsers, setRegisteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    employeeId: "",
    phone: "",
    department: "",
    position: "",
    joiningDate: "",
  });

  // Fetch departments
  const fetchDepartments = async () => {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(
        "http://localhost:5000/api/departments",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        return;
      }

      const user = JSON.parse(localStorage.getItem("user"));

      if (user?.role === "manager") {
        const myDepartments = data.filter(
          (department) =>
            department.manager &&
            department.manager._id === user.id
        );

        setDepartments(myDepartments);
      } else {
        setDepartments(data);
      }
    } catch (error) {
      console.error(error);
      alert("Unable to load departments");
    }
  };

  // Fetch registered employees without profiles
  const fetchRegisteredUsers = async () => {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/employees",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Unable to load registered employees");
        return;
      }

      setRegisteredUsers(data);
    } catch (error) {
      console.error(error);
      alert("Unable to load registered employees");
    }
  };

  useEffect(() => {
    const loadData = async () => {
      await Promise.all([
        fetchDepartments(),
        fetchRegisteredUsers(),
      ]);

      setLoading(false);
    };

    loadData();
  }, []);

  // Handle normal input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Handle registered employee selection
  const handleUserSelect = (e) => {
    const selectedUser = registeredUsers.find(
      (user) => user.email === e.target.value
    );

    setFormData({
      ...formData,
      email: selectedUser?.email || "",
      name: selectedUser?.name || "",
    });
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      navigate("/employees");
    }
  };

  // Submit employee profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.name ||
      !formData.email ||
      !formData.employeeId ||
      !formData.phone ||
      !formData.department ||
      !formData.position ||
      !formData.joiningDate
    ) {
      alert("Please fill all fields");
      return;
    }

    const token = localStorage.getItem("token");

    try {
      setSubmitting(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/employees",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Employee assignment failed");
        return;
      }

      alert("Employee assigned to department successfully!");

      if (onEmployeeAdded) {
        onEmployeeAdded();
      }

      setFormData({
        name: "",
        email: "",
        employeeId: "",
        phone: "",
        department: "",
        position: "",
        joiningDate: "",
      });

      if (onClose) {
        onClose();
      } else {
        navigate("/employees");
      }
    } catch (error) {
      console.error(error);
      alert("Server connection failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="employee-modal-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        className="employee-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-employee-title"
      >
        <div className="employee-modal-header">
          <div>
            <h2 id="add-employee-title">Add Employee</h2>
            <p>Assign a registered employee to a department</p>
          </div>

          <button
            type="button"
            className="employee-modal-close"
            onClick={handleClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {loading ? (
          <p className="employee-modal-loading">
            Loading departments and employees...
          </p>
        ) : (
          <form
            className="employee-modal-form"
            onSubmit={handleSubmit}
          >
            <div className="employee-form-grid">

              {/* Registered employee */}
              <div className="employee-form-field">
                <label htmlFor="registered-employee">
                  Select Registered Employee
                </label>

                <select
                  id="registered-employee"
                  name="email"
                  value={formData.email}
                  onChange={handleUserSelect}
                  required
                >
                  <option value="">Select employee</option>

                  {registeredUsers.map((user) => (
                    <option key={user._id} value={user.email}>
                      {user.name} ({user.email})
                    </option>
                  ))}
                </select>
              </div>

              {/* Employee ID */}
              <div className="employee-form-field">
                <label htmlFor="employee-id">Employee ID</label>
                <input
                  id="employee-id"
                  type="text"
                  name="employeeId"
                  value={formData.employeeId}
                  onChange={handleChange}
                  placeholder="EMP005"
                  required
                />
              </div>

              {/* Phone */}
              <div className="employee-form-field">
                <label htmlFor="employee-phone">Phone number</label>
                <input
                  id="employee-phone"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="9876543210"
                  required
                />
              </div>

              {/* Department */}
              <div className="employee-form-field">
                <label htmlFor="employee-department">Department</label>
                <select
                  id="employee-department"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select department</option>

                  {departments.map((department) => (
                    <option
                      key={department._id}
                      value={department._id}
                    >
                      {department.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Position */}
              <div className="employee-form-field">
                <label htmlFor="employee-position">Position</label>
                <input
                  id="employee-position"
                  type="text"
                  name="position"
                  value={formData.position}
                  onChange={handleChange}
                  placeholder="Frontend Developer"
                  required
                />
              </div>

              {/* Joining date */}
              <div className="employee-form-field">
                <label htmlFor="employee-joining-date">
                  Joining date
                </label>
                <input
                  id="employee-joining-date"
                  type="date"
                  name="joiningDate"
                  value={formData.joiningDate}
                  onChange={handleChange}
                  required
                />
              </div>

            </div>

            <div className="employee-modal-actions">
              <button
                type="button"
                className="employee-cancel-button"
                onClick={handleClose}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="employee-submit-button"
                disabled={submitting}
              >
                {submitting ? "Assigning Employee..." : "Add Employee"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default AddEmployee;
