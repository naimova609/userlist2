const url = "http://localhost:3000/users"
const box = document.querySelector(".box");
const search = document.querySelector(".search");
const adddialog = document.querySelector(".adddialog");
const addform = document.querySelector(".addform");
const addbtn = document.querySelector(".addbtn");
const editdialog = document.querySelector(".editdialog");
const editform = document.querySelector(".editform");
const delicon = document.querySelector(".delicon");
const cancelbtn = document.querySelector(".cancelbtn");
let savebtn = document.querySelector(".savebtn");
let updatebtn = document.querySelector(".updatebtn");
let currentUser = null;
let ids = [];

addbtn.onclick = () => {
    adddialog.showModal();
}
cancelbtn.onclick = () => {
    adddialog.close();
}

addform.onsubmit = (e) => {
    e.preventDefault();
    let user = {
        name: addform["addname"].value,
        image: addform["addimage"].value,
        company: addform["addcompany"].value,
        role: addform["addrole"].value,
        status: addform["addstatus"].value === "active",
        verified: addform["addverified"].value === "yes",
    };
    addUser(user);
    adddialog.close();
    addform.reset();
}

async function addUser(user) {
    try {
        await axios.post(url, user);
        getUser();
    } catch (err) {
        console.error(err);
    }
}

async function getUser() {
    try {
        const { data } = await axios.get(url)
        showUser(data);
    } catch (err) {
        console.error(err);
    }
}

async function delUser(id) {
    try {
        await axios.delete(`${url}/${id}`);
        getUser();
    } catch (err) {
        console.error(err);
    }
}

search.oninput = async () => {
    let value = search.value;
    try {
        const res = await axios.get(`${url}?name=${value}`);
        showUser(res.data);
    } catch (error) {
        console.error(error);
        showUser([]);
    }
};

function toggleDropdown(user, event) {
    event.stopPropagation();
    currentUser = user;
    document.querySelectorAll('.dropdown-content').forEach(dropdown => {
        dropdown.classList.remove('show');
    });
    const dropdown = event.target.closest('.dropdown').querySelector('.dropdown-content');
    dropdown.classList.toggle('show');
}

document.addEventListener('click', function () {
    document.querySelectorAll('.dropdown-content').forEach(dropdown => {
        dropdown.classList.remove('show');
    });
});

function openEdit(user) {
    currentUser = user;
    editdialog.showModal();
    editform["editname"].value = user.name;
    editform["editimage"].value = user.image;
    editform["editcompany"].value = user.company;
    editform["editrole"].value = user.role;
    editform["editstatus"].value = user.status ? "active" : "Inactive";
    editform["editverified"].value = user.verified ? "yes" : "no";

    editform.onsubmit = async (e) => {
        e.preventDefault();
        let newUser = {
            ...user,
            name: editform["editname"].value,
            image: editform["editimage"].value,
            company: editform["editcompany"].value,
            role: editform["editrole"].value,
            status: editform["editstatus"].value === "active",
            verified: editform["editverified"].value === "yes",
        };
        try {
            await axios.put(`${url}/${newUser.id}`, newUser);
            getUser();
            editdialog.close();
        } catch (err) {
            console.error(err);
        }
    };
}

function showUser(data) {
    box.innerHTML = "";
    data.forEach((e) => {
        const container = document.createElement("tr");
        container.innerHTML = `
        <td>
            <div class="name">
                <input type="checkbox" class="checkdel">
                <img src="${e.image}" alt="">
                <p>${e.name}</p>
            </div>
        </td>
        <td>${e.company}</td>
        <td>${e.role}</td>
        <td><span class="${e.verified ? "Yes" : "No"}">${e.verified ? "Yes" : "No"}</span></td>
        <td><span class="${e.status ? "active" : "inactive"}">${e.status ? "Active" : "Inactive"}</span></td>
        <td>
            <div class="dropdown">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor"
                     class="bi bi-three-dots dropbtn" viewBox="0 0 16 16"
                     onclick="toggleDropdown(${JSON.stringify(e).replace(/"/g, '&quot;')}, event)">
                    <path d="M3 9.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/>
                </svg>
                <div class="dropdown-content">
                    <a href="#view">View</a>
                    <a href="#edit" onclick="event.preventDefault(); openEdit(${JSON.stringify(e).replace(/"/g, '&quot;')})">Edit</a>
                    <a href="#delete" onclick="event.preventDefault(); delUser('${e.id}')">Delete</a>
                </div>
            </div>
        </td>`;
        const checkdel = container.querySelector(".checkdel");
        checkdel.onclick = () => {
            if (checkdel.checked) {
                ids.push(e.id);
            }
            else {
                ids = [...new Set(ids)];
                ids = ids.filter((id) => {
                    return id !== e.id
                })
            }
            delicon.onclick = () => {
                for (let id of ids) {
                    delUser(id);
                }
                ids = [];
            }
        }
        box.append(container);
    });
}

getUser();