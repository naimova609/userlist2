let url = "http://localhost:3007/user";
let box = document.querySelector(".box");
let adddialog = document.querySelector(".adddialog");
let addform = document.querySelector(".addform");
let cancelbtn = document.querySelector(".cancelbtn");
let cancelbtn1 = document.querySelector(".cancelbtn1");
let cancelbtn2 = document.querySelector(".cancelbtn2");
let editdialog = document.querySelector(".editdialog");
let editform = document.querySelector(".editform");
let addbtn = document.querySelector(".addbtn");
let search = document.querySelector(".search");
let infodialog = document.querySelector(".infodialog");
let infoform = document.querySelector(".infoform");
let checkdel = document.querySelector(".checkdel");
let filter = document.querySelector(".filter");
let allBtn = document.getElementById("allBtn");
let paidBtn = document.getElementById("paidBtn");
let unpaidBtn = document.getElementById("unpaidBtn");
let overdueBtn = document.getElementById("overdueBtn");
let totalAmount = document.getElementById("totalAmount");

let obj = [];
let allUsers = [];
let sorted = false;

// UTILITIES
function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

// ASYNC FUNCTIONS
async function getUser() {
    try {
        const res = await axios.get(url);
        allUsers = res.data;
        showUser(allUsers);
    } catch (err) {
        console.error(err);
    }
}

async function addUser(data) {
    try {
        await axios.post(url, data);
        getUser();
    } catch (err) {
        console.error(err);
    }
}

async function updateUser(id, data) {
    try {
        await axios.put(`${url}/${id}`, data);
        getUser();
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

// UI FUNCTIONS
function showUser(data) {
    let cnt = 0
    box.innerHTML = "";
    data.forEach((e, el) => {
        cnt += Number(e?.amount);
        const statusClass = e.userStatus.toLowerCase() === "active" ? "status-active" : "status-inactive";
        let paymentClass = "";
        if (e.paymentStatus.toLowerCase() === "paid") paymentClass = "payment-paid";
        else if (e.paymentStatus.toLowerCase() === "unpaid") paymentClass = "payment-unpaid";
        else if (e.paymentStatus.toLowerCase() === "overdue") paymentClass = "payment-overdue";
        const container = document.createElement("tr");
        container.innerHTML = `
          <td><input type="checkbox" data-id="${e.id}"></td>
          <td><p>${e.name}</p><p>${e.email}</p></td>
          <td class="${statusClass}">${capitalizeFirst(e.userStatus)}</td>
          <td class="${paymentClass} payment"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-circle" viewBox="0 0 16 16">
            <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16"/>
          </svg>${e.paymentStatus}</td>
          <td>$${e.amount}</td>
          <td class="btns">
            <p>View More</p>
            <div class="dropdown">
              <button onclick="toggleDropdown('dropdown-${el}', event)" class="dropbtn">⋮</button>
              <div id="dropdown-${el}" class="dropdown-content">
                <a href="#" class="viewbtn">View</a>
                <a href="#" class="editbtn">Edit</a>
                <a href="#" class="delbtn" style="color:red;">Delete</a>
              </div>
            </div>
          </td>
        `;

        const delbtn = container.querySelector(".delbtn");
        const editbtn = container.querySelector(".editbtn");
        const viewbtn = container.querySelector(".viewbtn");
        const cb = container.querySelector("input");

        cb.onchange = () => {
            cb.checked ? obj.push(e.id) : obj = obj.filter(id => id !== e.id);
            checkdel.style.display = obj.length ? "inline-block" : "none";
        };
        delbtn.onclick = () => delUser(e.id);
        editbtn.onclick = () => {
            editUser(e.id);
            editform["editname"].value = e.name;
            editform["editemail"].value = e.email;
            editform["edituserstatus"].value = e.userStatus;
            editform["editpaymentstatus"].value = e.paymentStatus;
            editform["editamount"].value = e.amount;
        };

        viewbtn.onclick = () => viewUser(e.id);

        box.append(container);
    });
    totalAmount.innerHTML = `$${cnt}.00 USD`;
}


function filterByPayment(status) {
    if (status === "all") showUser(allUsers);
    else showUser(allUsers.filter(u => u.paymentStatus.toLowerCase() === status.toLowerCase()));
}

function toggleDropdown(id, event) {
    event.stopPropagation();
    const dropdown = document.getElementById(id);
    document.querySelectorAll(".dropdown-content").forEach(d => {
        if (d !== dropdown) d.style.display = "none";
    });
    dropdown.style.display = dropdown.style.display === "block" ? "none" : "block";
}

window.onclick = function (e) {
    if (!e.target.matches('.dropbtn')) {
        document.querySelectorAll(".dropdown-content").forEach(d => d.style.display = "none");
    }
}

function viewUser(id) {
    const user = allUsers.find(u => u.id === id);
    infodialog.showModal();
    infoform["infoname"].value = user.name;
    infoform["infoemail"].value = user.email;
    infoform["infouserstatus"].value = user.userStatus;
    infoform["infopaymentstatus"].value = user.paymentStatus;
    infoform["infoamount"].value = user.amount;

    infoform.onsubmit = (e) => {
        e.preventDefault();
        infodialog.close();
        infoform.reset();
    };
}

function editUser(id) {
    editdialog.showModal();
    editform.onsubmit = (e) => {
        e.preventDefault();
        const data = {
            name: editform["editname"].value,
            email: editform["editemail"].value,
            userStatus: editform["edituserstatus"].value,
            paymentStatus: editform["editpaymentstatus"].value,
            amount: editform["editamount"].value
        };
        updateUser(id, data);
        editdialog.close();
    };
}

// EVENT HANDLERS
addbtn.onclick = () => adddialog.showModal();
cancelbtn.onclick = () => { adddialog.close(); addform.reset(); };
cancelbtn1.onclick = () => { editdialog.close(); editform.reset(); };
cancelbtn2.onclick = () => { infodialog.close(); infoform.reset(); };

checkdel.onclick = async () => {
    for (let id of obj) await delUser(id);
    obj = [];
    checkdel.style.display = "none";
};
allBtn.onclick = () => filterByPayment("all");
paidBtn.onclick = () => filterByPayment("paid");
unpaidBtn.onclick = () => filterByPayment("unpaid");
overdueBtn.onclick = () => filterByPayment("overdue");

addform.onsubmit = (e) => {
    e.preventDefault();
    const data = {
        name: addform["addname"].value,
        email: addform["addemail"].value,
        userStatus: addform["userstatus"].value,
        paymentStatus: addform["addpaymentstatus"].value,
        amount: addform["addamount"].value
    };
    addUser(data);
    adddialog.close();
    addform.reset();
};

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

filter.onclick = async () => {
    const res = await fetch(url);
    const data = await res.json();
    if (!sorted) {
        data.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
        sorted = true;
    } else {
        data.sort((a, b) => a.id - b.id);
        sorted = false;
    }
    showUser(data);
    checkdel.style.display = obj.length ? "inline-block" : "none";
};


getUser();